import {TRACKS,pointAt,nearestT} from './tracks.js';
import {RACERS,ITEMS,itemForPosition} from './racers.js';

export default class Race {
  constructor(i){
    this.track=TRACKS[i];
    this.karts=[];
    for(let r=0;r<8;r++){
      const t=-0.015-r*0.006, p=pointAt(this.track,t), lat=(r%2?1:-1)*38;
      const nx=Math.cos(p.angle+Math.PI/2), ny=Math.sin(p.angle+Math.PI/2);
      const skill=0.88+((r*37)%10)/80;
      this.karts.push({
        ...RACERS[r],
        x:p.x+nx*lat, y:p.y+ny*lat, angle:p.angle, speed:0, progress:t, lap:1,
        item:null, boostT:0, spinT:0, shieldT:0, driftCharge:0,
        ai:r>0, skill, lane:(r%2?1:-1)*38
      });
    }
    this.itemsOnTrack=[];
    for(let j=0;j<8;j++){
      const t=j/8, p=pointAt(this.track,t);
      const it=ITEMS[j%6];
      this.itemsOnTrack.push({x:p.x, y:p.y, id:it.id, icon:it.icon, active:true});
    }
    this.peels=[];
  }
  update(dt,input){
    const k=this.karts[0];
    if(k.spinT<=0){
      if(input.up) k.speed+=280*dt;
      else if(input.down) k.speed-=200*dt;
      k.speed*=Math.exp(-0.55*dt);
      k.speed=Math.max(-60,Math.min(k.boostT>0?640:440,k.speed));
      const steerScale=Math.min(1,Math.abs(k.speed)/160);
      if(input.left) k.angle-=2.4*steerScale*dt;
      if(input.right) k.angle+=2.4*steerScale*dt;
      if(input.drift && Math.abs(k.speed)>50){
        k.driftCharge+=dt;
        if(k.driftCharge>0.5) k.boostT=0.5;
      } else k.driftCharge=0;
    }
    for(let i=1;i<8;i++){
      const a=this.karts[i];
      if(a.spinT<=0){
        const target=pointAt(this.track, a.progress+0.014);
        const nx=Math.cos(a.angle+Math.PI/2), ny=Math.sin(a.angle+Math.PI/2);
        const tx=target.x+nx*a.lane, ty=target.y+ny*a.lane;
        const ang=Math.atan2(ty-a.y, tx-a.x);
        let d=ang-a.angle;
        while(d>Math.PI)d-=2*Math.PI;
        while(d<-Math.PI)d+=2*Math.PI;
        a.angle+=d*4*dt;
        a.speed+=100*dt*a.skill;
        a.speed=Math.min(220*a.skill, a.speed);
      }
    }
    for(const k of this.karts){
      if(k.spinT>0){ k.spinT-=dt; k.speed*=0.9; continue; }
      if(k.boostT>0){ k.boostT-=dt; k.speed+=200*dt; }
      if(k.shieldT>0) k.shieldT-=dt;
      k.x+=Math.cos(k.angle)*k.speed*dt;
      k.y+=Math.sin(k.angle)*k.speed*dt;
      const p=pointAt(this.track, k.progress);
      const dist=Math.hypot(k.x-p.x, k.y-p.y);
      if(dist>60) k.speed*=0.95;
      const nt=nearestT(this.track, k.x, k.y);
      const cur=((k.progress%1)+1)%1;
      let d=nt-cur;
      if(d>0.5) d-=1;
      if(d<-0.5) d+=1;
      k.progress+=d;
      k.lap=1+Math.floor(Math.max(0,k.progress));
      for(const it of this.itemsOnTrack){
        if(it.active && Math.hypot(k.x-it.x, k.y-it.y)<20 && !k.item){
          k.item=it.id;
          it.active=false;
        }
      }
      for(const o of this.karts){
        if(o===k) continue;
        const dx=k.x-o.x, dy=k.y-o.y;
        const dist=Math.hypot(dx,dy);
        if(dist>0.01 && dist<20){
          const nx=dx/dist, ny=dy/dist;
          k.x+=nx*2; k.y+=ny*2;
          o.x-=nx*2; o.y-=ny*2;
          k.speed*=0.9; o.speed*=0.9;
        }
      }
    }
  }
  useItem(){
    const k=this.karts[0];
    if(!k.item) return;
    const id=k.item;
    k.item=null;
    if(id===1){ k.boostT=0.8; }
    else if(id===2){
      for(const o of this.karts){
        if(o!==k && Math.hypot(k.x-o.x, k.y-o.y)<100){
          o.spinT=1.5;
          this.peels.push({x:o.x, y:o.y, t:1.5});
        }
      }
    }
    else if(id===3){ k.shieldT=5; }
    else if(id===4){
      for(const o of this.karts){
        if(o!==k && Math.hypot(k.x-o.x, k.y-o.y)<100){
          o.speed*=0.5;
        }
      }
    }
    else if(id===5){
      const t=k.progress+0.05;
      const p=pointAt(this.track, t);
      const it=ITEMS[0];
      this.itemsOnTrack.push({x:p.x, y:p.y, id:it.id, icon:it.icon, active:true});
    }
    else if(id===6){
      for(const o of this.karts){
        if(o!==k && Math.hypot(k.x-o.x, k.y-o.y)<100){
          o.item=null;
        }
      }
    }
  }
  state(){
    const sorted=[...this.karts].sort((a,b)=>b.progress-a.progress);
    const standings=sorted.map(k=>k.name);
    const playerPos=sorted.findIndex(k=>k===this.karts[0])+1;
    const playerItem=ITEMS.find(it=>it.id===this.karts[0].item);
    return {
      track: this.track,
      karts: this.karts.map(k=>({
        ...k,
        drift: k.driftCharge>0,
        boost: k.boostT>0,
        spin: k.spinT>0
      })),
      itemsOnTrack: this.itemsOnTrack,
      peels: this.peels,
      camera: {x:this.karts[0].x, y:this.karts[0].y, zoom:0.85},
      lap: this.karts[0].lap,
      totalLaps: this.track.laps,
      position: playerPos,
      speedKmh: Math.round(Math.abs(this.karts[0].speed)*0.36),
      itemIcon: playerItem ? playerItem.icon : null,
      itemName: playerItem ? playerItem.name : null,
      standings,
      playerName: this.karts[0].name,
      banner: null,
      subBanner: null,
      countdown: null
    };
  }
}
