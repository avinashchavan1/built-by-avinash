// Read the offline master's single video track straight from the already
// downloaded blob. No network seeks, second encode or reversed movie.
export function readIndex(bytes:Uint8Array, length:number, count:number,intra=false){
 const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength)
 const u=(offset:number)=>view.getUint32(offset)
 function find(name:string,start:number,end:number){
  for(let i=start;i+8<=end;){
   const size=u(i)
   if(size<8)break
   if(String.fromCharCode(...bytes.subarray(i+4,i+8))===name)return [i+8,i+size] as const
   i+=size
  }
  throw Error('Missing MP4 box '+name)
 }
 const moov=find('moov',0,bytes.length)
 const trak=find('trak',...moov),mdia=find('mdia',...trak)
 const stbl=find('stbl',...find('minf',...mdia))
 const stsd=find('stsd',...stbl)
 const entry=find('hvc1',stsd[0]+8,stsd[1])
 const config=find('hvcC',entry[0]+78,entry[1])
 const description=bytes.slice(...config)
 const [sizes]=find('stsz',...stbl),[sync]=intra?[0]:find('stss',...stbl)
 // package-master produces one contiguous, non-interleaved mdat with
 // decode order equal to presentation order (no audio or B frames).
 const [base,limit]=find('mdat',0,bytes.length)
 if(u(sizes+8)!==count||u(sizes+4)!==0||limit!==length)throw Error('Unknown master layout')
 const offsets=[base]
 for(let i=0;i<count;i++)offsets.push(offsets[i]+u(sizes+12+4*i))
 const keys=intra?Array.from({length:count},(_,i)=>i):Array.from({length:u(sync+4)},(_,i)=>u(sync+8+4*i)-1)
 keys.push(count)
 if(keys[0]!==0||keys.some((k,i)=>i&&(k<=keys[i-1]||k-keys[i-1]>120))||offsets[count]!==limit)
  throw Error('Invalid sample table')
 return {offsets,keys,description}
}

export function nearest(values:number[],time:number){
 let a=0,b=values.length-1
 while(a<b){const m=(a+b)>>1;if(values[m]<time)a=m+1;else b=m}
 return a&&time-values[a-1]<values[a]-time?a-1:a
}
