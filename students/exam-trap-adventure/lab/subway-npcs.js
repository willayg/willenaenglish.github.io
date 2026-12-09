// Approved illustrated NPC sprite atlases: 4 poses in a 192×48 transparent PNG for each character.
window.EXAM_SUBWAY_NPCS={
 async build(){
  const ids=['attendant','businessman','grandma','cleaner','clerk','commuter'];
  const data=[...window.EXAM_SUBWAY_ILLUSTRATED_ROWS_A,...window.EXAM_SUBWAY_ILLUSTRATED_ROWS_B];
  const seq={
   attendant:{idle:[0],check:[0,1,1,0],point:[0,2,2,0],walk:[0,3]},
   businessman:{idle:[0],coffee:[0,1,1,0],sleep:[2],reaction:[0,3,0]},
   grandma:{idle:[0],scold:[0,1,1,0],walk:[0,2],hold:[3]},
   cleaner:{idle:[0],drive:[1],brake:[0,2,2,0],walk:[0,3]},
   clerk:{idle:[0],scan:[0,1,1,0],handOver:[1,2,2,0],walk:[0,3]},
   commuter:{idle:[0],phone:[0],run:[1,2],surprise:[3]}
  };
  const art={},sheets={};
  await Promise.all(ids.map(async(id,i)=>{
   const im=await new Promise((ok,no)=>{const a=new Image();a.onload=()=>ok(a);a.onerror=()=>no(Error('Illustrated NPC atlas '+id+' failed'));a.src='data:image/png;base64,'+data[i]});
   if(im.naturalWidth!==192||im.naturalHeight!==48)throw Error('NPC atlas dimensions: '+id);
   sheets[id]=im;art[id]=Array.from({length:4},(_,j)=>{const cv=document.createElement('canvas');cv.width=cv.height=96;const c=cv.getContext('2d');c.imageSmoothingEnabled=false;c.drawImage(im,j*48,0,48,48,0,0,96,96);return cv});
  }));return {art,seq,sheets};
 }
};