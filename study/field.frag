precision mediump float;
varying vec3 tint;
void main(){
 vec2 q=gl_PointCoord-.5;
 float r=dot(q,q);
 gl_FragColor=vec4(tint*(exp(-68.*r)+.15*exp(-13.*r)),1.);
}
