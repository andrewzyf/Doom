// Analytic light pools and glass spill shared by the Low and PBR shaders.
export const wingWash = `
uniform sampler2D windowPattern;
uniform float seconds, charge;
float candle(float n){ return .93+.05*sin(seconds*7.3+n*5.)+.04*sin(seconds*12.1+n*9.); }
float hearthlight(){ return .8+.12*sin(seconds*8.7)+.09*sin(seconds*14.9+1.3)+.06*sin(seconds*23.); }
vec3 wingWash(vec3 p, vec3 albedo, vec3 incoming) {
    if(p.z>=67.86){
      float basin=exp(-.32*abs(length(p.xz-vec2(26.6,82.))-2.72));
      float occlusion=1.-.68*basin*(1.-smoothstep(-5.04,-3.2,p.y));
      vec2 courtyard=p.xz-vec2(26.6,82.);
      float portico=1.-smoothstep(1.1,4.9,abs(courtyard.x-14.));
      float shadow=1.-.68*portico*(1.-smoothstep(74.,77.,p.z))*(1.-smoothstep(-5.04,-3.65,p.y));
      float foot=1.-.56*exp(-.92*abs(p.z-68.)-max(0.,p.y+5.04));
      return foot*shadow*occlusion*(incoming*.72+albedo*vec3(.82,.44,.27));
    }
    if(p.x>43.6 && p.z<47.) {
      // Library: reading lamps, a candle ring and low honeyed windows.
      vec3 desk=vec3(abs(p.x-50.1)-1.8,p.y-1.18,p.z-37.45);
      vec3 ring=p-vec3(50.1,4.6,42.);
      float lamp=3.4/(1.+1.5*dot(desk,desk))+2.5/(1.+.17*dot(ring,ring));
      float sun=exp(-.2*(p.z-30.));
      float lattice=smoothstep(.2,.6,abs(cos(p.x*2.24+p.z*.36)));
      float shade=.4+.6*smoothstep(.1,1.6,6.5-abs(p.x-50.1)+max(0.,p.y+.54));
      return shade*(incoming*.34+albedo*(vec3(.3,.18,.09)+vec3(1.,.56,.22)*lamp*candle(1.)
        +vec3(1.1,.68,.3)*sun*(.5+1.5*lattice)));
    }
    if(p.x>43.6) {
      // Chamber: firelight against cool evening glass behind the bed.
      vec3 side=vec3(abs(p.x-50.1)-3.68,p.y-1.,p.z-64.35);
      vec3 hearth=p-vec3(55.5,.1,55.6);
      vec3 ring=p-vec3(50.1,4.3,54.39);
      float lamp=2.7/(1.+1.7*dot(side,side))+1.5/(1.+.2*dot(ring,ring));
      float fire=5.2*hearthlight()/(1.+.42*dot(hearth,hearth));
      float sun=exp(-.24*(68.-p.z))*(.45+1.3*smoothstep(.25,.7,abs(cos(p.x*1.76))));
      float shade=.42+.58*smoothstep(.1,1.7,6.5-abs(p.x-50.1)+max(0.,p.y+.54));
      return shade*(incoming*.33+albedo*(vec3(.23,.14,.2)+vec3(1.,.54,.26)*lamp
        +vec3(1.,.36,.1)*fire+vec3(.66,.42,.86)*sun));
    }
    if(p.x<15.6 && p.z>56.) {
      // Laboratory: idle vessels glow. The core floods the room when lit.
      vec3 core=p-vec3(8.6,-1.92,62.);
      float field=length(core);
      float bench=1.7/(1.+.9*dot(p.xy-vec2(2.5,-3.6),p.xy-vec2(2.5,-3.6)))*exp(-.22*max(0.,abs(p.z-62.)-2.));
      float rings=.5+.5*sin(field*3.1-seconds*3.4);
      float live=charge*(.95+.05*sin(seconds*21.)*sin(seconds*13.));
      return incoming*.3+albedo*(vec3(.1,.17,.22)+vec3(.34,.5,.98)*bench
        +vec3(.16,.62,.62)*exp(-.6*abs(field-3.4))
        +vec3(.3,1.15,1.05)*live*(3.2/(1.+.16*field*field)+.7*rings*exp(-.2*field)));
    }
    if(p.x<15.6 && p.z>44.) {
      // Armoury: blue steel daylight, broken by the forge in the corner.
      vec3 coal=p-vec3(3.1,-3.6,54.6);
      float fire=6.2*hearthlight()/(1.+.5*dot(coal,coal));
      float sun=exp(-.17*(p.z-44.))*(.5+1.25*smoothstep(.3,.7,abs(cos((p.x-8.6)*1.785))));
      float shade=.45+.55*smoothstep(0.,1.5,7.-abs(p.x-8.6)+max(0.,p.y+4.9));
      return shade*(incoming*.42+albedo*(vec3(.16,.175,.2)+vec3(.62,.71,.87)*sun+vec3(1.,.35,.08)*fire));
    }
    if(p.z<36.5 && p.x<15.6) {
      // Passage: snow light at both sides and three hanging lanterns.
      vec3 lamp=vec3(mod(p.x-6.1,3.)-1.5,p.y-2.95,p.z-34.95);
      float bay=.4+.6*smoothstep(-.3,.8,cos((p.x-6.6)*3.1416));
      return incoming*.36+albedo*(vec3(.15,.18,.26)+vec3(.62,.76,1.08)*bay*.62
        +vec3(1.,.55,.21)*2.1*candle(p.x)/(1.+.62*dot(lamp,lamp)));
    }
    if(p.x>37.6) {
      // Cloister: pale window bays alternate with warm lantern pools.
      float near=9.;
      near=min(near,abs(p.z-32.88)); near=min(near,abs(p.z-41.)); near=min(near,abs(p.z-45.6));
      near=min(near,abs(p.z-50.2)); near=min(near,abs(p.z-58.1)); near=min(near,abs(p.z-63.25));
      vec3 lamp=vec3(p.x-40.6,p.y-3.7,near);
      float bay=smoothstep(-.35,.9,cos((p.z-31.6)*1.4819));
      float rake=exp(-.3*max(0.,p.y+.72));
      return incoming*.34+albedo*(vec3(.13,.17,.25)+vec3(.6,.76,1.12)*bay*(.34+.72*rake)
        +vec3(1.,.53,.2)*2.6*candle(near)/(1.+.36*dot(lamp,lamp)));
    }
    if(p.z>56.) {
      // Gate hall: a sunrise through the glass and the lit dial of the clock.
      vec3 ring=p-vec3(26.6,1.8,62.), dial=p-vec3(36.6,2.4,62.);
      vec2 q=abs(p.xz-vec2(26.6,62.));
      float wall=exp(-.42*(6.-q.y))+.8*exp(-.42*max(0.,11.-q.x));
      float shade=.5+.5*smoothstep(0.,1.6,min(11.-q.x,6.-q.y)+max(0.,p.y+4.9));
      return shade*(incoming*.4+albedo*(vec3(.24,.17,.15)+vec3(1.,.56,.34)*wall*.95
        +vec3(1.,.62,.26)*(3.3/(1.+.085*dot(ring,ring))+2.8/(1.+.22*dot(dial,dial)))));
    }
    vec3 d=vec3(abs(p.x-26.6),p.y,p.z-30.);
    vec3 flame=vec3(d.x-3.65,p.y-3.75,d.z-3.1);
    float axial=exp(-.26*d.x-.13*abs(d.z));
    if (p.x>15.6 && p.x<37.6 && p.z<56.) {
      // Project linked settings obliquely, breaking over the vertical risers.
      vec2 st=vec2((p.x-26.6)*.36+p.z*.102, .114*p.z+.019*p.y);
      vec3 prism=texture2D(windowPattern,abs(fract(st*.5)*2.-1.)).rgb;
      float penumbra=smoothstep(-.54,.84,cos(st.x*2.36-st.y*6.28));
      float pool=exp(-.13*abs(p.z-44.)-.183*d.x);
      float edge=1.-.71*smoothstep(4.,7.,d.x);
      float warm=4.4/(1.+.83*dot(flame,flame));
      float elev=exp(-.73*abs(d.x-9.42)-.56*abs(mod(d.z+1.,6.)-3.));
      vec3 sun=vec3(1.,.67,.32)*(.12+prism.r*1.55+prism.g*.77)*pool*penumbra;
      return incoming*.26 + albedo*(vec3(.06,.13,.088)+sun*edge+
        vec3(.13,.44,.21)*elev+vec3(.32,.89,.54)*axial+vec3(1.,.36,.044)*warm)
        +vec3(.016,.07,.038)*axial;
    }
    return incoming*.45+albedo*vec3(.13,.24,.18);
}
`
