// A crossing is an ordered list of grapheme/word fragments; there is no
// dependency on Magic E powers or the landscape. More than two fragments work.
export const CROSSINGS=[
  {
    "target": "cape",
    "parts": [
      "cap",
      "e"
    ],
    "audio": "https://get-audio-urls.willena.workers.dev/audio/bunny-fox-phonics-word-cape--67deffe3b46e566c5c18ed4fd39b2e03f9757dfc04ffd48ab43da571676e735d.mp3",
    "decoys": [
      [
        "cat",
        "cup",
        "can",
        "cop"
      ],
      [
        "a",
        "i",
        "o",
        "u"
      ]
    ]
  },
  {
    "target": "kite",
    "parts": [
      "kit",
      "e"
    ],
    "audio": "https://get-audio-urls.willena.workers.dev/audio/bunny-fox-phonics-word-kite--3591a5f42988663e7622cfe68d9ddeae432b56d733cf287278b794df671a67f4.mp3",
    "decoys": [
      [
        "kid",
        "cut",
        "pit",
        "sit"
      ],
      [
        "a",
        "i",
        "o",
        "u"
      ]
    ]
  },
  {
    "target": "pine",
    "parts": [
      "pin",
      "e"
    ],
    "audio": "https://get-audio-urls.willena.workers.dev/audio/bunny-fox-phonics-word-pine--ca15958fbb9639945c1e2f2df639d431cec7d2f1efdea833eb77d3b37584c016.mp3",
    "decoys": [
      [
        "pen",
        "pan",
        "pig",
        "fin"
      ],
      [
        "a",
        "i",
        "o",
        "u"
      ]
    ]
  },
  {
    "target": "cube",
    "parts": [
      "cub",
      "e"
    ],
    "audio": "https://get-audio-urls.willena.workers.dev/audio/bunny-fox-phonics-word-cube--9a775dfc925c8286087b5b8fd3364dc2713832fb553ed25563150fbc532b956d.mp3",
    "decoys": [
      [
        "cup",
        "cab",
        "cut",
        "sub"
      ],
      [
        "a",
        "i",
        "o",
        "u"
      ]
    ]
  }
];
export function validateCrossings(rounds){
 if(!Array.isArray(rounds)||!rounds.length)throw Error('No crossing rounds');
 for(const r of rounds)if(!r.audio||!r.parts?.length||r.parts.join('')!==r.target||r.decoys?.length!==r.parts.length||r.parts.some((p,i)=>new Set([p,...r.decoys[i]]).size!==5))throw Error('Invalid crossing '+r.target);
 return rounds;
}
export function makeStones(r,step,seed){
 const values=[r.parts[step],...r.decoys[step]];
 // Shuffle deterministically for the attempt; no correct-position pattern.
 let n=(seed+1)*9127+(step+1)*2719;
 for(let i=values.length-1;i>0;i--){n=(n*1664525+1013904223)>>>0;const j=n%(i+1);[values[i],values[j]]=[values[j],values[i]]}
 return values.map((letter,i)=>({letter,id:step+'-'+i,brick:'stone-'+((seed*7+i+step*3)%20),step,i}));
}
export function answer(r,step,letter){return letter===r.parts[step]?{correct:true,next:step+1,complete:step+1===r.parts.length}:{correct:false,next:step,complete:false}}
