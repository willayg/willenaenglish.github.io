// Book-only transfer practice. Rare final clusters deliberately have fewer common words.
export const BOOK_EXAMPLES=Object.freeze({
 "letter:a": [
  "apple",
  "ant",
  "ax",
  "alligator",
  "astronaut",
  "ankle"
 ],
 "letter:b": [
  "ball",
  "bat",
  "bag",
  "bed",
  "bear",
  "bee"
 ],
 "letter:c": [
  "cat",
  "cap",
  "cup",
  "cow",
  "car",
  "coat"
 ],
 "letter:d": [
  "dog",
  "duck",
  "doll",
  "door",
  "desk",
  "drum"
 ],
 "letter:e": [
  "egg",
  "elbow",
  "elephant",
  "engine",
  "exit",
  "elf"
 ],
 "letter:f": [
  "fish",
  "fan",
  "foot",
  "fox",
  "fork",
  "frog"
 ],
 "letter:g": [
  "goat",
  "gum",
  "gift",
  "gate",
  "goose",
  "game"
 ],
 "letter:h": [
  "hat",
  "hand",
  "hen",
  "hill",
  "house",
  "horse"
 ],
 "letter:i": [
  "igloo",
  "insect",
  "ink",
  "itch",
  "ill",
  "inch"
 ],
 "letter:j": [
  "jam",
  "jet",
  "jug",
  "jelly",
  "jump",
  "jacket"
 ],
 "letter:k": [
  "kite",
  "king",
  "key",
  "kick",
  "kitten",
  "kangaroo"
 ],
 "letter:l": [
  "lion",
  "leaf",
  "leg",
  "lamp",
  "lemon",
  "lake"
 ],
 "letter:m": [
  "moon",
  "map",
  "milk",
  "mouse",
  "mat",
  "monkey"
 ],
 "letter:n": [
  "nest",
  "net",
  "nose",
  "nut",
  "nail",
  "nurse"
 ],
 "letter:o": [
  "octopus",
  "ox",
  "ostrich",
  "otter",
  "olive",
  "odd"
 ],
 "letter:p": [
  "pig",
  "pen",
  "pot",
  "pan",
  "pear",
  "plum"
 ],
 "letter:q": [
  "queen",
  "quilt",
  "quiz",
  "quick",
  "quiet",
  "quack"
 ],
 "letter:r": [
  "rabbit",
  "ring",
  "red",
  "rat",
  "rain",
  "rope"
 ],
 "letter:s": [
  "sun",
  "sock",
  "sand",
  "seal",
  "soup",
  "soap"
 ],
 "letter:t": [
  "tiger",
  "top",
  "tent",
  "tub",
  "tap",
  "turtle"
 ],
 "letter:u": [
  "umbrella",
  "up",
  "under",
  "uncle",
  "undo",
  "upset"
 ],
 "letter:v": [
  "van",
  "vest",
  "vet",
  "vine",
  "violin",
  "vase"
 ],
 "letter:w": [
  "web",
  "water",
  "wind",
  "wall",
  "well",
  "wagon"
 ],
 "letter:x": [
  "fox",
  "box",
  "ax",
  "six",
  "mix",
  "wax"
 ],
 "letter:y": [
  "yo-yo",
  "yak",
  "yes",
  "yell",
  "yellow",
  "yogurt"
 ],
 "letter:z": [
  "zebra",
  "zoo",
  "zip",
  "zigzag",
  "zero",
  "zoom"
 ],
 "short:a": [
  "cat",
  "bat",
  "rag",
  "ham",
  "wax",
  "cab"
 ],
 "short:e": [
  "bed",
  "hen",
  "jet",
  "hem",
  "vet",
  "fed"
 ],
 "short:i": [
  "sit",
  "fin",
  "lid",
  "bib",
  "zip",
  "wig"
 ],
 "short:o": [
  "dog",
  "log",
  "mop",
  "cob",
  "dot",
  "fox"
 ],
 "short:u": [
  "cup",
  "rug",
  "nut",
  "gum",
  "bun",
  "hut"
 ],
 "magic:a": [
  "cape",
  "name",
  "wave",
  "plate",
  "date",
  "race"
 ],
 "magic:i": [
  "kite",
  "lime",
  "pipe",
  "five",
  "dime",
  "dive"
 ],
 "magic:o": [
  "hope",
  "hole",
  "mole",
  "pole",
  "woke",
  "robe"
 ],
 "magic:u": [
  "cube",
  "cute",
  "mute",
  "mule",
  "use",
  "fume"
 ],
 "magic:u-oo": [
  "tube",
  "tune",
  "rude",
  "rule",
  "flute",
  "prune"
 ],
 "team:ai": [
  "rain",
  "tail",
  "mail",
  "pain",
  "chain",
  "brain"
 ],
 "team:ay": [
  "play",
  "ray",
  "hay",
  "bay",
  "tray",
  "gray"
 ],
 "team:ee": [
  "tree",
  "bee",
  "see",
  "seed",
  "weed",
  "cheek"
 ],
 "team:ea": [
  "leaf",
  "pea",
  "tea",
  "peach",
  "bead",
  "seal"
 ],
 "team:oa": [
  "boat",
  "goat",
  "soap",
  "loaf",
  "toast",
  "toad"
 ],
 "team:ow": [
  "snow",
  "low",
  "slow",
  "glow",
  "show",
  "blow"
 ],
 "island:igh": [
  "light",
  "high",
  "right",
  "tight",
  "sight",
  "bright"
 ],
 "island:ie": [
  "pie",
  "tie",
  "lie",
  "die",
  "cried",
  "tried"
 ],
 "island:ue": [
  "blue",
  "clue",
  "glue",
  "true",
  "due",
  "sue"
 ],
 "island:ew": [
  "chew",
  "blew",
  "drew",
  "flew",
  "grew",
  "stew"
 ],
 "island:ooShort": [
  "book",
  "cook",
  "foot",
  "look",
  "wood",
  "wool"
 ],
 "island:ooLong": [
  "moon",
  "spoon",
  "food",
  "boot",
  "broom",
  "zoo"
 ],
 "digraph:sh": [
  "ship",
  "shell",
  "brush",
  "shoe",
  "shop",
  "dish"
 ],
 "digraph:ch": [
  "chin",
  "cheese",
  "cherry",
  "chess",
  "chair",
  "lunch"
 ],
 "digraph:thin": [
  "thin",
  "thick",
  "thumb",
  "bath",
  "moth",
  "tooth"
 ],
 "digraph:this": [
  "this",
  "that",
  "these",
  "those",
  "them",
  "then"
 ],
 "digraph:ng": [
  "sing",
  "ring",
  "wing",
  "king",
  "bang",
  "long"
 ],
 "digraph:ck": [
  "sock",
  "duck",
  "rock",
  "lock",
  "pack",
  "back"
 ],
 "initial_blend_bl": [
  "black",
  "blue",
  "block",
  "blink",
  "bloom",
  "blow"
 ],
 "initial_blend_cl": [
  "clap",
  "clip",
  "clam",
  "clock",
  "cloud",
  "clean"
 ],
 "initial_blend_fl": [
  "flag",
  "flap",
  "flat",
  "flip",
  "fly",
  "flower"
 ],
 "initial_blend_gl": [
  "glad",
  "glue",
  "glass",
  "glove",
  "glow",
  "globe"
 ],
 "initial_blend_pl": [
  "plant",
  "plum",
  "plug",
  "plate",
  "plane",
  "please"
 ],
 "initial_blend_sl": [
  "slide",
  "slip",
  "sled",
  "slug",
  "slap",
  "sleep"
 ],
 "initial_blend_br": [
  "brush",
  "brick",
  "bread",
  "broom",
  "brown",
  "brave"
 ],
 "initial_blend_cr": [
  "crab",
  "crib",
  "crane",
  "crow",
  "crack",
  "cream"
 ],
 "initial_blend_dr": [
  "drum",
  "drop",
  "drip",
  "dress",
  "dream",
  "drive"
 ],
 "initial_blend_fr": [
  "frog",
  "fry",
  "free",
  "fruit",
  "fresh",
  "frame"
 ],
 "initial_blend_gr": [
  "grin",
  "grab",
  "grass",
  "grape",
  "grasshopper",
  "grow"
 ],
 "initial_blend_pr": [
  "press",
  "prize",
  "print",
  "prince",
  "pretzel",
  "present"
 ],
 "initial_blend_tr": [
  "trip",
  "track",
  "truck",
  "train",
  "tree",
  "trap"
 ],
 "initial_blend_sc": [
  "scab",
  "scarf",
  "scan",
  "scare",
  "scoop",
  "score"
 ],
 "initial_blend_sk": [
  "skip",
  "skate",
  "skin",
  "skill",
  "skirt",
  "sky"
 ],
 "initial_blend_sm": [
  "smile",
  "small",
  "smell",
  "smoke",
  "smooth",
  "smart"
 ],
 "initial_blend_sn": [
  "snail",
  "snap",
  "snout",
  "snack",
  "sneeze",
  "snore"
 ],
 "initial_blend_sp": [
  "spin",
  "spot",
  "spat",
  "spoon",
  "space",
  "spider"
 ],
 "initial_blend_st": [
  "stop",
  "star",
  "stick",
  "stone",
  "stamp",
  "step"
 ],
 "initial_blend_sw": [
  "swim",
  "swing",
  "swan",
  "sweet",
  "sweep",
  "switch"
 ],
 "initial_blend_tw": [
  "twin",
  "twist",
  "twig",
  "twice",
  "twelve",
  "twenty"
 ],
 "initial_blend_scr": [
  "scrub",
  "scratch",
  "scrape",
  "screen",
  "scream",
  "scroll"
 ],
 "initial_blend_spl": [
  "splash",
  "splat",
  "split",
  "splinter",
  "splendid"
 ],
 "initial_blend_spr": [
  "spring",
  "spray",
  "sprout",
  "spread",
  "sprint",
  "sprinkle"
 ],
 "initial_blend_str": [
  "street",
  "string",
  "straw",
  "strong",
  "stripe",
  "stream"
 ],
 "initial_blend_squ": [
  "squid",
  "square",
  "squeak",
  "squeeze",
  "squash",
  "squirrel"
 ],
 "initial_blend_shr": [
  "shrimp",
  "shrub",
  "shrink",
  "shred",
  "shriek",
  "shrug"
 ],
 "initial_blend_thr": [
  "three",
  "throw",
  "throne",
  "thread",
  "throat",
  "thrill"
 ],
 "final_blend_ct": [
  "act",
  "fact",
  "pact",
  "duct",
  "insect",
  "compact"
 ],
 "final_blend_ft": [
  "lift",
  "soft",
  "gift",
  "left",
  "craft",
  "raft"
 ],
 "final_blend_lb": [
  "bulb",
  "lightbulb"
 ],
 "final_blend_ld": [
  "cold",
  "old",
  "gold",
  "fold",
  "hold",
  "wild"
 ],
 "final_blend_lf": [
  "elf",
  "wolf",
  "shelf",
  "self"
 ],
 "final_blend_lk": [
  "milk",
  "silk",
  "elk",
  "bulk",
  "hulk"
 ],
 "final_blend_lm": [
  "film",
  "elm",
  "helm"
 ],
 "final_blend_lp": [
  "help",
  "yelp",
  "gulp",
  "pulp",
  "kelp",
  "scalp"
 ],
 "final_blend_lt": [
  "belt",
  "melt",
  "felt",
  "salt",
  "quilt",
  "bolt"
 ],
 "final_blend_mp": [
  "jump",
  "bump",
  "lamp",
  "camp",
  "stamp",
  "lump"
 ],
 "final_blend_nd": [
  "hand",
  "sand",
  "band",
  "land",
  "pond",
  "wind"
 ],
 "final_blend_nk": [
  "sink",
  "pink",
  "bank",
  "tank",
  "wink",
  "drink"
 ],
 "final_blend_nt": [
  "tent",
  "ant",
  "plant",
  "bent",
  "mint",
  "paint"
 ],
 "final_blend_pt": [
  "kept",
  "slept",
  "swept",
  "wept",
  "crept",
  "leapt"
 ],
 "final_blend_sk": [
  "desk",
  "mask",
  "ask",
  "task",
  "tusk",
  "dusk"
 ],
 "final_blend_sp": [
  "crisp",
  "clasp",
  "gasp",
  "wasp",
  "wisp",
  "lisp"
 ],
 "final_blend_st": [
  "nest",
  "best",
  "fast",
  "last",
  "toast",
  "chest"
 ],
 "final_blend_nch": [
  "bench",
  "lunch",
  "pinch",
  "punch",
  "munch",
  "bunch"
 ],
 "final_blend_lch": [
  "belch",
  "mulch",
  "gulch",
  "filch"
 ],
 "final_blend_nths": [
  "tenths",
  "months"
 ],
 "vowel_extra_aw": [
  "saw",
  "paw",
  "jaw",
  "draw",
  "straw",
  "claw"
 ],
 "vowel_extra_oi": [
  "coin",
  "oil",
  "soil",
  "boil",
  "point",
  "joy"
 ],
 "vowel_extra_ou": [
  "out",
  "loud",
  "cloud",
  "round",
  "sound",
  "shout"
 ],
 "vowel_extra_schwa": [
  "around",
  "away",
  "about",
  "again",
  "banana",
  "sofa"
 ],
 "r_controlled_ar": [
  "car",
  "star",
  "jar",
  "farm",
  "cart",
  "park"
 ],
 "r_controlled_or": [
  "fork",
  "corn",
  "horn",
  "horse",
  "storm",
  "short"
 ],
 "r_controlled_er": [
  "bird",
  "girl",
  "shirt",
  "hurt",
  "turn",
  "fern"
 ],
 "r_controlled_unstressed_er": [
  "teacher",
  "sister",
  "brother",
  "farmer",
  "baker",
  "painter"
 ],
 "r_controlled_air": [
  "chair",
  "fair",
  "pair",
  "bear",
  "pear",
  "hair"
 ],
 "r_controlled_ear": [
  "near",
  "ear",
  "hear",
  "deer",
  "clear",
  "cheer"
 ],
 "digraph_zh": [
  "measure",
  "treasure",
  "vision",
  "usual",
  "pleasure",
  "casual"
 ]
});
export const CVC_EXAMPLES=Object.freeze({
 "a": [
  "rag",
  "cab",
  "ham",
  "wax",
  "yak",
  "jab"
 ],
 "e": [
  "web",
  "peg",
  "hem",
  "jet",
  "vet",
  "fed"
 ],
 "i": [
  "bib",
  "lid",
  "fin",
  "wig",
  "zip",
  "fig"
 ],
 "o": [
  "cob",
  "log",
  "rod",
  "mop",
  "fox",
  "cot"
 ],
 "u": [
  "rug",
  "mug",
  "hut",
  "nut",
  "gum",
  "bun"
 ]
});
