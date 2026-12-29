"""Snow-side loading and unloading points on the survey. Indices start at zero."""
# A point may be a surveyed vertex 'source:index' or a measured offset in local
# metres at a terminal. The last column selects the outgoing line at a fork.
STATIONS = {
    # Arc 1600
    'ddf6d4': ((-2765, 4880), 'e3cb55:18', '0124c9'),
    'f52db4': ((-1093, 536), '2dfc00:2', '2dfc00'),
    'bc2764': ('740757:24', 'a1f373:62', 'a1f373'),
    '732cf8': ((-1193, 2909), 'a1f373:19', 'a1f373'),
    'feea0d': ('014ba5:1', '11eba9:0', '11eba9'),
    '19460e': ('1c6d76:-1', '1c6d76:0', '1c6d76'),
    '5b57fe': ('24beb0:-1', 'e80543:0', 'e80543'),
    '7281bf': ('146083:-1', '695e5d:0', '695e5d'),
    'fdf4b5': ('ca073c:-1', 'ca073c:0', 'ca073c'),
    '515937': ('720f65:-1', '720f65:0', '720f65'),
    # Arc 1800
    '93544a': ('1e907f:-1', (-1910, 347), None),
    '7fbe30': ('8e0879:-1', 'ee1b43:1', 'd78d05'),
    '63ec29': ('ee1b43:1', (-4, -2130), None),
    '4960d8': ('1e5d3b:1', '5828eb:0', '5828eb'),
    'cdb296': ('d70c6d:1', 'de12c5:3', 'de12c5'),
    'df2861': ('e2a2a4:-1', 'ce2172:1', '468ec8'),
    '89a7a3': ('c499c4:61', '1a2766:1', '333f5c'),
    '2c77d4': ('4f8193:4', '85738e:2', '85738e'),
    'e9be14': ('villards-glisse:1', 'villards-glisse:0', 'villards-glisse'),
    '292380': ('villards-virages:1', 'villards-virages:0', 'villards-virages'),
    # Arc 1950 and Arc 2000
    'b80462': ('690739:1', '63e1c7:0', '63e1c7'),
    'eddbbb': ('fbd408:-1', '42a8fb:0', '690739'),
    '403535': ('fb6e8c:6', '82052b:1', 'ebd2ba'),
    'f69f5a': ('f25520:1', '0e49e9:1', '0e49e9'),
    'a90beb': ('52a426:-1', '28bbfb:0', '28bbfb'),
    '56bbed': ('efa44e:1', 'a1f373:0', 'a1f373'),
    '208c0a': ('89a527:3', 'fb6e8c:1', 'fb6e8c'),
    '273853': ('a5c03f:8', '570812:1', '32199f'),
    'accaff': ('8ef617:-1', 'f73b0e:1', '7f1bcb'),
    '93fe2d': ('eb9cae:2', 'f14359:1', 'f14359'),
    'efa045': ('fd8c71:-1', 'ee3aef:1', 'fbd408'),
    'b02fa5': ('5f9a43:-1', 'f80fcf:0', 'f80fcf'),
    '1ef184': ('f8105d:4', 'f8105d:0', 'f8105d'),
    '74d64b': ((1663, 83), '446c9b:0', '446c9b'),
    '5f813f': ('5b4cc8:2', '47dae9:0', '47dae9'),
    '6f8e97': ('b8d96d:7', 'b8d96d:0', 'b8d96d'),
    'b44d36': ('657727:1', 'cd33d0:0', 'cd33d0'),
    '0749cf': ('c7eaf7:11', 'da0adb:2', None),
    # Villaroger
    'e86621': ('84f2fd:13', (2580, 1536), None),
    '06866b': ('f793f1:0', '312d67:6', '312d67'),
    '4d864d': ('cd7038:0', '33e8d6:11', '33e8d6'),
    'azure-lift': ('azure-snow:5', 'azure-snow:0', 'azure-snow'),
    # Peisey-Vallandry
    'faeb78': ((-4354, -2318), (-3661, -2130), None),
    '183c25': ('7ef884:14', '26360d:2', '3c3fda'),
    '124cf4': ('75d0e9:-1', '3a9172:1', '3a9172'),
    'd75cff': ('edc3cc:5', 'b2ccc0:1', '608c29'),
    '9c746d': ('06774a:4', '3a4023:1', '3a4023'),
    '1667d5': ('407cea:-1', '79666f:0', '407cea'),
    '148274': ('440941:-1', '8a0148:0', '962d92'),
    '4d7126': ('68576e:4', '68576e:0', '68576e'),
    'dcb5a5': ('db3cda:7', '2836e5:0', '2836e5'),
    '4ca6b6': ('d00dd0:5', 'd00dd0:1', 'd00dd0'),
}

# Unusable tails at head houses and loading pens. Trim by original vertex
# numbers so the stored survey can always be compared with the skiable line.
TRIM = {
    'a069c0': (0, 2), '2dfc00': (2, -1), '740757': (0, 24),
    'b6dce9': (0, 6), '4ef042': (0, 0), '014ba5': (0, 1),
    '1ad3f6': (0, 0), 'ee1b43': (1, -1),
    '1e5d3b': (0, 1), 'd70c6d': (0, 1), 'de12c5': (3, -1),
    'ce2172': (1, -1), 'c499c4': (0, 61), '1a2766': (1, -1),
    '4f8193': (0, 4), '85738e': (2, -1), 'fb6e8c': (1, 6),
    '82052b': (1, -1), '570812': (1, -1), 'a5c03f': (0, 8),
    'f25520': (0, 1), '0e49e9': (1, -1), 'efa44e': (0, 1),
    '6b512b': (0, 0), 'd4499c': (1, -1), '89a527': (0, 3),
    'f73b0e': (1, -1), 'eb9cae': (0, 2), 'f14359': (1, -1),
    'ee3aef': (1, -1), 'f8105d': (0, 4), '657727': (0, 1),
    'da0adb': (0, 2), '10c003': (1, -1), '84f2fd': (0, 13),
    'f793f1': (0, 0), '312d67': (6, -1), 'cd7038': (0, 0),
    'd556df': (0, 0), '7ef884': (0, 14), '26360d': (2, -1),
    '3a9172': (1, -1), 'b2ccc0': (1, -1), 'fab590': (2, -1), 'edc3cc': (0, 5),
    '06774a': (0, 4), '3a4023': (1, -1),
}

STOPS = {'ddf6d4': [(-2068, 3740)]}
DOWNLOAD = {'ddf6d4', 'faeb78', '0749cf', '93544a'}

# Unsigned station approaches and shared runouts. No piste or Passport
# distance is assigned here. A dot joins a lift source to its pad name.
WALKS = {
    'arc-1600': {
        'snowfront': ('960770:3', '740757:13'),
        'mont-blanc': ('740757:22', '732cf8.load'),
        'cachette': ('b6dce9:6', 'bc2764.load'),
        'bourg': ('ddf6d4.load', (-2768, 4894), 'ddf6d4.load'),
        'granges': ('24beb0:11', 'ddf6d4.stop'),
        'millerette': ('5b57fe.load', 'ddf6d4.stop'),
        'funiculaire-cachette': ('ddf6d4.top', 'bc2764.load'),
    },
    'arc-1800': {
        'dahu-chantel': ('bb275c:4', '93544a.top', 'bb275c:5'),
        'dahu-vagere': ('93544a.load', 'df2861.load'),
        'transarc-mid': ('7fbe30.top', '351b66:0'),
        'transarc-col': ('63ec29.top', 'c42331:0'),
        'minis': ('a504e4:26', 'e9be14.top'),
        'glisse': ('e9be14.load', '4960d8.load'),
        'alpage': ('01119d:2', '292380.top'),
        'virages': ('292380.load', '88d157:0'),
        'arpette': ('a069c0:2', 'f52db4.load'),
    },
    'arc-2000': {
        'bois-de-l-ours': ('89a527:0', 'a90beb.load'),
        'eldorador': ('1ef184.top', '74d64b.load'),
        'cabriolet-high': ('0749cf.top', '1ef184.top'),
        'cabriolet-low': ('0749cf.load', '6cb9c3:21'),
        'rhodos': ('1ef184.top', '74d07c:0'),
        'droset': ('647b44:26', '676765:0'),
        'boarder': ('c05a83:4', '8738cb:0'),
    },
    'villaroger': {
        'le-pre': ('683710:5', 'e86621.load'),
        'droset': ('e86621.top', '06866b.load'),
        'les-lys': ('e86621.top', 'e85954:0'),
        'azure': ('e86621.top', 'azure-lift.load'),
        'azure-droset': ('azure-lift.load', '06866b.load'),
    },
    'peisey-vallandry': {
        'villaret': ('faeb78.load', (-4368, -2319), 'faeb78.load'),
        'plan-peisey': ('c3aaa8:-1', 'faeb78.top', '9c746d.load'),
        'premiers-virages': ('d58ae8:7', '4d7126.load'),
        'grizzly': ('d75cff.top', 'fab590:2'),
    },
}

# Surveys often terminate under the bullwheel. Choose snow beside it, keeping
# any shared ski junction shared after the offset.
PADS = {
    'bc2764.load': (-1234, 2915), 'feea0d.top': (239, 1319),
    '19460e.load': (-1373, 2733), '19460e.top': (-1005, 2414),
    '5b57fe.load': (-2082, 3710), '5b57fe.top': (-1949, 3618),
    '7281bf.load': (-809, 881), 'fdf4b5.load': (-1449, 2365),
    '515937.load': (-1076, 2382), '515937.top': (-962, 2052),
    '93544a.load': (-2353, 440), '7fbe30.load': (-2421, 161),
    'df2861.load': (-2401, 375), 'df2861.top': (-422, -212),
    'eddbbb.load': (1394, -59), 'eddbbb.top': (2012, -1693),
    'a90beb.load': (1128, 334), 'accaff.load': (1165, -2459),
    'accaff.top': (2454, -2975), 'efa045.load': (1469, -17),
    'b02fa5.load': (1877, 126), 'b02fa5.top': (1808, -15),
    '74d64b.top': (1713, 152), '5f813f.load': (1221, -541),
    '5f813f.top': (1343, -438), '6f8e97.load': (1672, -36),
    '6f8e97.top': (1782, -20), 'b44d36.top': (153, -616),
    '4d864d.top': (1984, 2035), '124cf4.load': (-2353, -1406),
    '1667d5.load': (-2275, -2185),
    '1667d5.top': (-1625, -2420), '148274.load': (-3372, -2518),
    '148274.top': (-3095, -2435), '4d7126.load': (-1721, -2027),
    '4d7126.top': (-1652, -2113), 'dcb5a5.load': (-2293, -2250),
    'dcb5a5.top': (-2110, -2440), '4ca6b6.load': (-1746, -2025),
    '4ca6b6.top': (-1736, -2100),
}
