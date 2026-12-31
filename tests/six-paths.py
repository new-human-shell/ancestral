"""Walk every school route on the actual painted mask, including sprite footprints."""
import os
from pathlib import Path
import runpy
from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    page, errors = farm['household'](browser, vacation=True)
    page.context.set_offline(True)
    report = page.evaluate("""() => {
        function inspect(index, closed=null) {
            const map=FarmSixPlaces.get(index), {w,h,spawn,points,classmates}=map;
            const floor=new Uint8Array(w*h);
            for(let j=0;j<w*h;j++)floor[j]=+map.walk(j%w,Math.floor(j/w));
            const offset=([x,y])=>y*w+x;
            const people=[...classmates.map(q=>[q.x,q.y,10,q.id])];
            if(index===2)people.push([332,233,17,'young Jason'],[366,232,17,'young Jarrod']);
            for(const [x,y,r,name] of people){
                if(!floor[offset([x,y])])throw Error(index+' / '+name+' stands in scenery');
                for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++)
                    if(dx*dx+dy*dy<r*r)floor[(y+dy)*w+x+dx]=0;
            }
            if(closed){
                const [x,y,width,height]=closed;
                for(let j=y;j<y+height;j++)floor.fill(0,j*w+x,j*w+x+width);
            }
            const first=offset(spawn),queue=new Int32Array(w*h),steps=new Int32Array(w*h);
            if(!floor[first])throw Error('Blocked spawn '+index);
            steps.fill(-1);steps[first]=0;
            let read=0,write=1;queue[0]=first;
            while(read<write){
                const j=queue[read++];
                for(const u of [j-1,j+1,j-w,j+w]){
                    if(!floor[u]||steps[u]>=0)continue;
                    steps[u]=steps[j]+1;queue[write++]=u;
                }
            }
            const lengths=points.map((point,i)=>{
                const n=offset(point);
                if(steps[n]<0)throw Error('Unreachable '+[index,i,point,closed]+' open='+floor[n]);
                // Every waypoint has room to stop and turn around.
                let count=0;
                for(let v=-5;v<=5;v++)for(let u=-5;u<=5;u++)if(steps[n+v*w+u]>=0)count++;
                if(count<80)throw Error('Narrow '+[index,i,point,count]);
                return steps[n];
            });
            return {index,lengths,visited:write};
        }
        const all=[1,2,3].map(i=>inspect(i));
        // Close either crossing. A longer way around must still exist.
        inspect(1,[400,115,16,46]);inspect(1,[400,245,16,40]);
        inspect(2,[443,299,6,64]);inspect(2,[443,373,6,25]);
        inspect(3,[229,140,13,40]);inspect(3,[229,225,13,36]);
        // A flood fill alone misses sticky corners. Use the actual movement
        // integrator at both normal speed and a low frame rate.
        const d=document.createElement('canvas').getContext('2d');
        d.canvas.width=352;d.canvas.height=216;
        function cross(index,x,y,seconds,dt,tap){
            const room=FarmSixPlaces.get(index),camera=FarmSixWalk.view(room,x,y);
            const walk=FarmSixWalk.create({index,x,y,cast:()=>['jason'],points:()=>[],nearby(){},trigger(){}});
            if(tap)walk.tap((tap[0]-camera.left)*camera.scale,(tap[1]-camera.top)*camera.scale);
            else walk.direction(1,0);
            for(let t=0;t<seconds-1e-8;t+=dt){
                const [a,b]=walk.position();
                walk.draw(d,t,dt);
                const [u,v]=walk.position();
                if(!room.walk(u,v)||Math.hypot(u-a,v-b)>79*dt+1.5)
                    throw Error('Skipped a step at '+[a,b,u,v]);
                if(room.classmates.some(q=>Math.hypot(q.x-u,q.y-v)<10))
                    throw Error('Walked through a classmate at '+[u,v]);
            }
            return walk.position();
        }
        for(const dt of [1/60,.1]){
            if(cross(1,370,124,.9,dt)[0]<430)throw Error('Missed locker bridge');
            if(cross(1,370,202,.9,dt)[0]>=398)throw Error('Walked on water');
            if(cross(1,228,254,.9,dt)[0]<280)throw Error('Stuck on Molly');
            if(cross(2,239,341,2.6,dt)[0]<437)throw Error('Blocked between seats');
            if(cross(2,239,335,1,dt)[0]>=268)throw Error('Walked through a seat');
            if(cross(2,424,369,1,dt,[473,376]).join()!=='473,376')throw Error('Missed side door');
        }
        // Jarrod's speech bubble floats above his head, outside his sprite.
        const home=FarmSixPlaces.get(5),[x,y]=home.points[0];
        let picked=null;
        const input=FarmSixWalk.create({index:5,x,y,points:()=>[{i:0,type:'friend'}],
          nearby:()=>{},trigger:i=>picked=i});
        const camera=FarmSixWalk.view(home,x,y-27);
        input.tap((x-camera.left)*camera.scale,(y-55-camera.top)*camera.scale);
        if(picked!==0)throw Error('Tap missed Jarrod’s speech bubble');
        return all;
    }""")
    assert [len(d['lengths']) for d in report] == [14,10,15], report
    assert not errors, errors
    page.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            run(browser)
    print('PASS 39 stops, school crossings, collision checks and auditorium aisles')
