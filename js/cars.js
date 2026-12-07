// Specs are approximate nominal values. glb = path where you place the real model (see ASSET_SOURCES.md).
const g=(id,name,hp,tq,mass,top,acc,final,steer,brake,grip,drag,len,w,color,red=8000)=>({id,name,glb:`assets/cars/${id}.glb`,hp,tq,mass,top,acc,final,steer,brake,grip,drag,len,w,color,red,gears:[3.1,2.1,1.55,1.2,.96,.8,.68]});
export const CARS=[
g('aventador','Lamborghini Aventador',730,690,1575,350,2.9,3.9,.5,1.25,1.12,.34,4.8,2.05,0xd1001c,8500),
g('revuelto','Lamborghini Revuelto',1001,725,1772,350,2.5,3.8,.5,1.3,1.15,.33,4.95,2.05,0xff7a00,9000),
g('ferrari','Ferrari sports car',710,770,1525,340,2.9,3.9,.52,1.25,1.15,.33,4.6,2.0,0xc40018,8000),
g('bmwm','BMW M-series',503,650,1725,290,3.5,3.7,.55,1.15,1.05,.34,4.8,1.9,0x1c6bd1,7200),
g('amg','Mercedes-AMG',577,700,1800,315,3.4,3.6,.55,1.15,1.05,.34,4.7,1.95,0x9aa0a6,7000),
g('porsche911','Porsche 911',443,530,1500,308,3.5,3.9,.55,1.2,1.12,.33,4.5,1.85,0xf2c200,7500),
g('gtr','Nissan GT-R',565,633,1740,315,2.9,3.8,.52,1.2,1.2,.35,4.7,1.95,0xeeeeee,7000),
g('supra','Toyota Supra',382,500,1540,250,4.1,3.8,.55,1.1,1.02,.33,4.4,1.85,0x222222,7000),
g('r8','Audi R8',602,560,1650,330,3.2,3.8,.52,1.2,1.12,.33,4.45,1.95,0x3d3d3d,8400),
g('mclaren','McLaren supercar',710,770,1435,340,2.8,3.9,.5,1.3,1.15,.32,4.6,2.0,0xff6a00,8000)];
export const TRAFFIC=[{len:4.3,w:1.8,color:0x8899aa,h:1.3},{len:4.6,w:1.85,color:0xaa3333,h:1.4},{len:4.0,w:1.7,color:0xddddcc,h:1.4},{len:5.4,w:2.0,color:0x335577,h:1.8}];
