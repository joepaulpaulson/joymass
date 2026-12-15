precision highp float;
uniform sampler2D volume;
uniform vec2 res,lightPos;
uniform float age,flight;
// Each texel contains adjacent slices of a periodic 3D noise field.
float cloudNoise(vec3 point) {
    vec3 index = floor(point), f = fract(point);
    f=f*f*(3.-2.*f);
    vec2 uv=index.xy+vec2(37.,17.)*index.z+f.xy;
    vec2 samples=texture2D(volume,(uv+.5)/256.).ra;
    return mix(samples.x,samples.y,f.z);
}
float body(vec3 p){
    return .55*cloudNoise(p)+.27*cloudNoise(p*2.08)+.13*cloudNoise(p*4.25)+.05*cloudNoise(p*8.7);
}
void main(){
    vec2 screen=(gl_FragCoord.xy-.5*res)/res.y;
    vec3 ray=vec3(screen.x,screen.y-.115,1.);
    vec3 eye=vec3(-.43*flight+.084*sin(.12*age),1.1-1.78*flight,flight*3.8+.012*age);
    vec3 sun=normalize(vec3(lightPos.x-screen.x,.76,.36));
    float depth=.06;
    float total=0.,lum=0.;
    // Front to back integration with shorter steps next to the lens.
    for(int i=0;i<32;i++){
        float stepLen=.039+float(i)*.0056;
        vec3 pos=eye+ray*depth;
        depth+=stepLen;
        if(abs(pos.y)>.57)continue;
        vec3 p=pos*vec3(1.86,3.3,1.86)+vec3(2.,17.,6.);
        float n=body(p);
        float mass=n-.31-.78*abs(pos.y)-.19*exp(-3.*pow(abs(pos.x-.11),2.));
        if(mass<=0.)continue;
        float shade=clamp(.56+1.9*(n-body(p+sun*.43))+pos.y,.08,1.);
        float absorb=(1.-total)*(1.-exp(-mass*stepLen*9.));
        lum+=absorb*shade;
        total+=absorb;
        if(total>.988)break;
    }
    gl_FragColor=vec4(total,lum,0.,1.);
}
