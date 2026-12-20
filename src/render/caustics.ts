// Emission is evaluated on the existing stone, never a second coplanar
// disc. Stationary mipmapped marble drives the small broken highlights.
// Only the broad modulation changes with time, including at grazing angles.
export const caustics = `
uniform float seconds;
vec3 sealLight(vec2 p, vec3 veins, vec3 flecks, float power) {
  float r=length(p);
  float stone=veins.r*.81+flecks.r*.19;
  float wave=sin(p.x*2.4+p.y*.7+seconds*.69)*sin(p.y*2.7-seconds*.42);
  float fissure=stone+(wave*.045)+.043*sin(r*10.5+stone*9.);
  float track=sin(7.4*r+veins.r*1.7+seconds*.31);
  float strength=.3+.7*smoothstep(-.4,1.,track);
  float rim=smoothstep(.29,1.,r)*(1.-smoothstep(3.6,4.08,r));
  float pools=smoothstep(.465,.68,fissure);
  float shards=smoothstep(.502,.68,fissure)*(.006+1.75*veins.g+1.58*flecks.g);
  float pulse=power*smoothstep(.69,.99,sin(r*4.1-seconds*2.5));
  vec3 jade=vec3(.048,.26,.045)*pools+vec3(.68,1.,.18)*shards;
  vec3 glint=vec3(.17,.56,.19)*pulse*(.16+veins.g);
  return rim*(jade*strength*(.97+1.42*power)+glint);
}
vec3 throneWash(vec3 p, vec3 lit){
  if(p.z>11.72 && p.y<-.889) {
    float band=abs(fract((p.x+p.z-14.92)/6.44+.5)-.5)+abs(fract((p.x-p.z+14.92)/6.44+.5)-.5);
    float side=abs(p.x);
    float lamp=exp(-.7*length(vec2(side-3.8,p.z-13.5)));
    return lit*1.27+vec3(.132,.096,.046)*smoothstep(.48,.52,band)*smoothstep(1.4,1.5,side)+vec3(.063,.034,.011)*lamp;
  }
  vec3 q=vec3(abs(p.x),p.y,p.z+9.8);
  float stair=exp(-.31*abs(q.z-2.94)-.44*q.x)*(1.-smoothstep(1.44,1.6,p.y));
  float shade=exp(-.16*abs(q.z))*(.84-.43*smoothstep(1.,4.,q.x));
  float cool=exp(-.44*length(vec3(q.x-3.5,p.y-.88,q.z-.95)));
  float light=exp(-.89*length(vec3(q.x-5.35,p.y-2.,min(abs(p.z-6.85),abs(p.z+5.35)))));
  float leak=smoothstep(-.7,.82,cos(1.75*p.x+.72*p.z));
  return lit*(.73+shade*.36+light*1.45)+
    vec3(.018,.132,.088)*cool+vec3(.143,.076,.028)*stair*(.24+.39*leak+.94*smoothstep(.67,.96,fract(p.y/.18+.024)));
}`
