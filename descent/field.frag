precision highp float;
varying vec3 tint;
uniform sampler2D cloudMap;
uniform vec2 res;
uniform float cloudWeight,travel;
uniform sampler2D matte;
uniform vec4 ridge;
void main(){
 vec2 q=gl_PointCoord-.5;
 float r=dot(q,q);
 float cover=texture2D(cloudMap,gl_FragCoord.xy/res).r*cloudWeight;
 vec2 uv=gl_FragCoord.xy/res;
 if(travel>0.){
   vec2 pos=(uv-ridge.xy)/ridge.zw;
   cover=max(cover,texture2D(matte,vec2(pos.x,1.-pos.y)).a);
 }
 gl_FragColor=vec4(tint*(1.-cover)*(exp(-68.*r)+.15*exp(-13.*r)),1.);
}
