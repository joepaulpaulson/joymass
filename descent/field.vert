precision highp float;
attribute vec4 seed;
uniform vec2 res,look,lightPos;
uniform float age,push,density;
uniform float progress,travel;
uniform vec4 shot;
uniform vec3 cues;
uniform vec2 village,plateSize;
varying vec3 tint;
void main(){
    float z=seed.z;
    float nearDust=smoothstep(.7,1.,z);
    float depth=1.-.66*nearDust*push;
    vec2 view=seed.xy*(1.+.13*push)/depth+look*(1.+nearDust*.43);
    view.x+=nearDust*(sin(age*.19+seed.w*230.)*.003+.035*push);
    vec2 p=view*vec2(res.y/res.x,1.);
    gl_Position=vec4(2.*p,0.,1.);
    float lum=pow(seed.w,5.);
    gl_PointSize=(2.+lum*4.2+nearDust*2.)*density/depth;
    float twinkle=.8+.2*sin(age*(.65+z)+seed.x*135.);
    float mask=smoothstep(-.46,-.29,seed.y-.09*abs(seed.x));
    float skyline=(p.y+.5-village.y)/plateSize.y+.31;
    mask*=mix(1.,smoothstep(.46,.70,skyline),smoothstep(.31,.58,progress));
    // Once the shelter fills the frame, stars only belong above its roof.
    float roofY=shot.z+shot.y*(.19+.48*min(.34,abs(p.x)/shot.x));
    float above=smoothstep(.0,.047,roofY-(.50-p.y));
    mask*=mix(1.,above,smoothstep(.01,.46,shot.w));
    mask*=1.-cues.y;
    float scatter=exp(-5.*distance(lightPos,view));
    tint=mix(vec3(.72,.83,1.),vec3(1.,.8,.53),smoothstep(.44,.97,z))*
      (.13+lum*.94)*twinkle*mask*mix(1.,.14+scatter*1.5,nearDust);
}
