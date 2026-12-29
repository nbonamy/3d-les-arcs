"""Compile the ski network from directed pieces of survey, merging shared vertices."""
import argparse
from collections import defaultdict
from math import dist
import re
from stations import STATIONS, TRIM, WALKS, STOPS, DOWNLOAD, PADS
from survey import SECTORS, read, sectors, source_key, survey, write, TARGET

WIDTHS = {'green': 24, 'blue': 27, 'red': 31, 'black': 26}
MARKERS = read('markers.json')


def number(i, size):
    return i if i >= 0 else size + i


def compact(references):
    """Consecutive vertices carry only the end indices in the runtime path."""
    path = []
    for pos in references:
        if path and isinstance(pos[0], str) and path[-1][0] == pos[0]:
            prev = path[-1]
            step = pos[1] - prev[-1]
            if abs(step) == 1 and (len(prev) == 2 or (prev[-1] - prev[1]) * step > 0):
                path[-1] = [pos[0], prev[1], pos[1]]
                continue
        path.append(pos)
    return path


def catalogue(packs):
    result = dict(sectors=SECTORS, pistes={}, mapPistes={}, lifts={})
    for s, pack in packs.items():
        for group in ('pistes', 'mapPistes'):
            for piste in pack.get(group, []):
                id = s + '/' + piste['id']
                if id in result['pistes'] or id in result['mapPistes']:
                    raise ValueError(f'Duplicate piste {id}')
                result[group][id] = dict(name=piste['name'], colour=piste['colour'])
                if id == 'arc-1800/tetras':
                    result[group][id]['training'] = True
        for lift in pack['lifts']:
            id = s + '/' + lift['id']
            result['lifts'][id] = {k: v for k, v in lift.items() if k not in ('id', 'bulletin')}
    return result


class Network:
    def __init__(self, packs, refresh=False):
        self.catalog = catalogue(packs)
        self.pistes = {**self.catalog['pistes'], **self.catalog['mapPistes']}
        self.survey = survey(packs, refresh)
        self.lines = self.survey['lines']
        self.pads = {}
        self.move = {}
        self.names = {}
        self.owners = defaultdict(set)
        self.forced = set()
        self.ref = {}
        self.segments = {}
        self.rides = []
        self.edges = {}
        self.output = {s: dict(nodes={}, edges=[], lifts=[]) for s in ['hub', *packs]}
        assert set(STATIONS) == set(self.survey['lifts'])
        for key, line in self.lines.items():
            for i, p in enumerate(line['points']):
                self.ref.setdefault(tuple(p), [key, i])
        for id, lift in self.catalog['lifts'].items():
            key = lift['source']
            base = re.sub('^(ts|tc|tk|tp)-', '', id.split('/')[1])
            for role, source in zip(('load', 'top', 'stop'), [*STATIONS[key][:2], *STOPS.get(key, [])]):
                tag = key + '.' + role
                p = self.at(source)
                self.pads[tag] = p
                if tag in PADS:
                    self.move[p] = PADS[tag]
                self.names.setdefault(p, base + '-' + role if role != 'stop' else 'les-granges')
                self.owners[p].add(id.split('/')[0])
            self.rides.append((self.pads[key + '.load'], self.pads[key + '.top']))
            if key in DOWNLOAD:
                self.rides.append(self.rides[-1][::-1])
            if key in STOPS:
                self.rides.append((self.pads[key + '.stop'], self.pads[key + '.top']))
        for s, pack in packs.items():
            for item in [*pack['pistes'], *pack.get('mapPistes', []), dict(id=None, paths=pack['links'])]:
                for path in item['paths']:
                    self.add_line(s, item['id'], path)
        for s, links in WALKS.items():
            for name, link in links.items():
                for point in link[1:-1]:
                    if not isinstance(point, str):
                        self.names[self.at(point)] = name + '-plaza'
                for i, (a, b) in enumerate(zip(link, link[1:])):
                    pair = self.at(a), self.at(b)
                    if pair in self.segments:
                        raise ValueError(f'Duplicate approach {s} {a} {b}')
                    self.segments[pair] = s, None, f'access-{name}', i
                    self.forced.update(pair)

    def at(self, point):
        if not isinstance(point, str):
            return tuple(point)
        if '.' in point:
            return self.pads[point]
        source, i = point.split(':')
        return tuple(self.lines[source]['points'][int(i)])

    def xy(self, p):
        return self.move.get(p, p)

    def reference(self, p):
        return list(self.move.get(p, self.ref.get(p, p)))

    def add_line(self, owner, name, path):
        k = source_key(path)
        size = len(self.lines[k]['points'])
        start, end = [number(i, size) for i in (path[1:] if isinstance(path, list) else (0, -1))]
        lower, upper = [number(i, size) for i in TRIM.get(k, (0, -1))]
        step = 1 if start < end else -1
        for i in range(start, end, step):
            if min(i, i + step) < lower or max(i, i + step) > upper:
                continue
            pair = self.at(f'{k}:{i}'), self.at(f'{k}:{i + step}')
            if pair[0] == pair[1]:
                continue
            if pair in self.segments:
                if not name:
                    continue
                if self.segments[pair][1]:
                    raise ValueError(f'Overlapping pistes {k}:{i} {self.segments[pair]}')
            self.segments[pair] = owner, name, k, i

    def chains(self):
        forward, backward = defaultdict(list), defaultdict(list)
        for a, b in self.segments:
            forward[a].append(b)
            backward[b].append(a)
        forks = set(self.names) | self.forced | {self.at('262eab:1')}
        for p in set(forward) | set(backward):
            if len(forward[p]) != 1 or len(backward[p]) != 1:
                forks.add(p)
                continue
            after = self.segments[p, forward[p][0]]
            before = self.segments[backward[p][0], p]
            if before[:2] != after[:2] or f'{after[2]}:{after[3]}' in MARKERS:
                forks.add(p)
        chains = []
        for a, b in self.segments:
            if a not in forks:
                continue
            path = [a, b]
            while path[-1] not in forks:
                path.append(forward[path[-1]][0])
            sector = self.segments[a, b][0]
            self.owners[a].add(sector)
            self.owners[path[-1]].add(sector)
            chains.append(path)
        assert sum(len(path) - 1 for path in chains) == len(self.segments)
        return chains

    def build(self):
        paths = self.chains()
        for ref, name in [('a1f373:95', 'belvedere-arpette'), ('a1f373:111', 'arpette-junction'),
                          ('28bbfb:2', 'clair-blanc'), ('47503c:35', 'arpette-2')]:
            self.names[self.at(ref)] = name
        nodes = {}
        for p, sectors in self.owners.items():
            owner = 'hub' if len(sectors) > 1 else next(iter(sectors))
            name = self.names.get(p) or '-'.join(map(str, self.ref[p]))
            node = owner + '/' + name
            assert node not in self.output[owner]['nodes'], node
            self.output[owner]['nodes'][node] = self.reference(p)
            nodes[p] = node
        exits = defaultdict(dict)
        distances = defaultdict(float)
        for path in paths:
            start, end = path[0], path[-1]
            owner, name, k, i = self.segments[tuple(path[:2])]
            piste = owner + '/' + name if name else None
            width = WIDTHS[self.pistes[piste]['colour']] if piste else 17
            slug, width = MARKERS.get(f'{k}:{i}', [f'{name or "link"}-{k}-{i}', width])
            id = owner + '/' + slug
            assert id not in self.edges, id
            edge = dict(id=id, piste=piste, width=width)
            edge.update({'from': nodes[start], 'to': nodes[end]})
            if len(path) > 2:
                edge['path'] = compact([self.reference(p) for p in path[1:-1]])
            size = sum(dist(self.xy(p), self.xy(q)) for p, q in zip(path, path[1:]))
            if size < 1:
                raise ValueError(f'Empty line {id}')
            distances[piste] += size
            self.output[owner]['edges'].append(edge)
            self.edges[id] = edge
            exits[start][k] = id
        for id, row in self.pistes.items():
            if not distances[id]:
                raise ValueError(f'Missing geometry for {id}')
            if distances[id] < 145:
                row['visitMetres'] = int(distances[id] * .65)
        for id, lift in self.catalog['lifts'].items():
            k = lift['source']
            a, b = self.pads[k + '.load'], self.pads[k + '.top']
            route = STATIONS[k][2]
            exit = exits[b][route] if route else next(iter(exits[b].values()))
            item = {'id': id, 'from': nodes[a], 'to': nodes[b], 'exit': exit}
            if k in DOWNLOAD:
                item['returnExit'] = next(iter(exits[a].values()))
            if k in STOPS:
                item['stops'] = [nodes[self.pads[k + '.stop']]]
            self.output[id.split('/')[0]]['lifts'].append(item)

    def save(self, check=False):
        write(TARGET / 'catalog.json', self.catalog, check)
        write(TARGET / 'survey.json', self.survey, check)
        for sector, data in self.output.items():
            path = TARGET / 'foundation.json' if sector == 'hub' else TARGET / 'sectors' / sector / 'network.json'
            write(path, data, check)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true', help='Compare the compiled data without writing it')
    parser.add_argument('--refresh', action='store_true', help='Read the local OpenSkiMap working set')
    args = parser.parse_args()
    graph = Network(sectors(), args.refresh)
    graph.build()
    graph.save(args.check)
    print(len(graph.owners), 'nodes,', len(graph.edges), 'runs and links,', len(graph.rides), 'boarding points')
