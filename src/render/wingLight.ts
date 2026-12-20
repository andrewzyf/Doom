// Analytic light pools and glass spill shared by the Low and PBR shaders.
export const wingWash = `
uniform sampler2D windowPattern;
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
    if(p.x>43.6){
      bool books=p.z<47.;
      vec3 desk=vec3(abs(p.x-50.1),p.y,p.z)-(books?vec3(1.8,1.18,37.45):vec3(3.68,1.,64.35));
      float lamp=4.6/(1.+1.7*dot(desk,desk));
      float edge=6.5-abs(p.x-50.1);
      float shade=.43+.57*smoothstep(.1,1.73,edge+max(0.,p.y+.54));
      float sun=exp(-.22*abs(p.z-(books?30.:68.)));
      float lattice=smoothstep(.31,.58,abs(cos(p.x*2.2+p.z*.5)));
      return shade*(incoming*.49+albedo*(vec3(.26,.17,.12)+
        vec3(1.,.51,.17)*lamp+vec3(.57,.92,.65)*sun*(.46+1.78*lattice)));
    }
    if(p.x<15.6 && p.z>56.){
      float field=length(p-vec3(8.6,-2.,62.));
      float rim=exp(-.83*abs(field-3.6));
      return incoming*.36+albedo*(vec3(.07,.22,.2)+vec3(.13,.84,.65)*rim);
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
    float stripe=pow(.5+.5*sin(p.x*3.8+p.z*.83),3.);
    float side=exp(-.43*abs(d.x-9.)-.6*abs(mod(d.z+1.,6.)-3.));
    vec3 light=vec3(.13,.24,.18)+vec3(.42,.93,.54)*side
      + vec3(1.,.42,.09)*5./(1.+.5*dot(flame,flame))
      + vec3(.73,.98,.48)*axial*(1.1+2.2*stripe);
    return incoming*.45 + albedo*light;
}
`
