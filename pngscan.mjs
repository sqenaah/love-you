import fs from 'node:fs';
import zlib from 'node:zlib';

function decodePNG(buf) {
  let pos = 8; // skip signature
  let w=0,h=0,bitDepth=0,colorType=0,idat=[];
  while (pos < buf.length) {
    const len = buf.readUInt32BE(pos); pos += 4;
    const type = buf.toString('ascii', pos, pos+4); pos += 4;
    const data = buf.slice(pos, pos+len); pos += len + 4;
    if (type==='IHDR'){ w=data.readUInt32BE(0); h=data.readUInt32BE(4); bitDepth=data[8]; colorType=data[9]; }
    else if (type==='IDAT') idat.push(data);
    else if (type==='IEND') break;
  }
  const raw = zlib.inflateSync(Buffer.concat(idat));
  const ch = colorType===6?4:colorType===2?3:colorType===0?1:0;
  if(!ch||bitDepth!==8) throw new Error('unsupported png '+colorType+'/'+bitDepth);
  const stride = w*ch;
  const out = Buffer.alloc(h*stride);
  let rp=0;
  for(let y=0;y<h;y++){
    const f=raw[rp++];
    const row=raw.slice(rp,rp+stride); rp+=stride;
    const prev=y?out.slice((y-1)*stride,y*stride):Buffer.alloc(stride);
    const cur=out.slice(y*stride,(y+1)*stride);
    for(let x=0;x<stride;x++){
      const a=x>=ch?cur[x-ch]:0, b=prev[x], c=x>=ch?prev[x-ch]:0;
      let v=row[x];
      if(f===1)v=(v+a)&255; else if(f===2)v=(v+b)&255; else if(f===3)v=(v+((a+b)>>1))&255;
      else if(f===4){const p=a+b-c,pa=Math.abs(p-a),pb=Math.abs(p-b),pc=Math.abs(p-c);v=(v+(pa<=pb&&pa<=pc?a:pb<=pc?b:c))&255;}
      cur[x]=v;
    }
  }
  return {w,h,ch,data:out};
}

// ищем крупные прямоугольные области «плоского» цвета, резко отличающиеся от тёмного фона
function scan(file){
  const {w,h,ch,data}=decodePNG(fs.readFileSync(file));
  console.log(file, w+'x'+h, 'channels',ch);
  const sat=[]; // яркие/насыщенные пиксели
  for(let y=0;y<h;y+=4){
    for(let x=0;x<w;x+=4){
      const i=(y*w+x)*ch;
      const r=data[i],g=data[i+1],b=data[i+2];
      const mx=Math.max(r,g,b),mn=Math.min(r,g,b);
      // яркий не-серый или просто яркий пиксель
      if(mx>140 && (mx-mn>30 || mx>200)) sat.push([x,y,r,g,b]);
    }
  }
  console.log('bright px sample:', sat.length);
  // гистограмма по Y: в каких полосах экрана сосредоточены яркие пиксели
  const bands={};
  for(const [x,y] of sat){const k=Math.floor(y/(h/20));bands[k]=(bands[k]||0)+1;}
  console.log('y-bands:', JSON.stringify(bands));
  // x-распределение
  const xbands={};
  for(const [x] of sat){const k=Math.floor(x/(w/20));xbands[k]=(xbands[k]||0)+1;}
  console.log('x-bands:', JSON.stringify(xbands));
}
scan('live_mobile.png');
scan('live_desktop.png');
