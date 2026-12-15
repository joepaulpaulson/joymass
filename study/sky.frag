precision highp float;
uniform sampler2D noiseTex,photo;
uniform vec2 res,lightPos,look;
uniform float age,brightness,progress,photoAspect,push;
float noise(vec2 q){
    vec2 f=fract(q); f=f*f*(3.-2.*f);
    return texture2D(noiseTex,(floor(q)+f+.5)/256.).r;
}
float gas(vec2 q){
    mat2 wind=mat2(1.86,-.81,.81,1.86);
    float n=0.;
    float a=.51;
    for(int i=0;i<6;i++){
        n+=a*noise(q); q=wind*q+vec2(4.1,21.8);a*=.51;
    }
    return n;
}
float ridge(float x){
    float amp=1.,m=0.;
    for(int i=0;i<7;i++){
        m+=amp*(noise(vec2(x,72.43))-.5);
        x=x*2.07+11.2;amp*=.51;
    }
    return m;
}
// Diffraction along a single axis, with a narrow hot filament and softer skirt.
float spike(vec2 p,float lengthScale){
    float x=abs(p.x)/lengthScale,y=abs(p.y);
    return exp(-2.35*x)*(1.95*exp(-y*182.)+.38*exp(-y*42.))/(.58+x);
}
vec3 beacon(vec2 v){
    vec2 p=v/(.093*(.64+.36*brightness)*(1.+.17*push));
    float r=length(p);
    vec2 q=mat2(.7071,.7071,-.7071,.7071)*p;
    float rays=spike(p,.97)+spike(p.yx,p.y<0.?1.64:1.12);
    rays+=.29*(spike(q,.6)+spike(q.yx,.6));
    float theta=atan(p.y,p.x);
    float fine=pow(noise(vec2(theta*63.,8.)),5.)*.42;
    float haze=.024/(.018+r*r)+.096*exp(-r*.88)+.13*exp(-r*4.);
    float beam=exp(-abs(p.x)*5./(.4+abs(p.y)))*smoothstep(.0,1.,-p.y)*exp(-r*.75);
    float core=7.*exp(-r*r*245.)+1.75*exp(-r*13.);
    vec3 energy=vec3(1.,.60,.24)*(haze+.075*beam)
              +vec3(1.,.78,.44)*(rays+fine*exp(-r*3.))
              +vec3(1.,.97,.84)*core;
    return brightness*(1.-exp(-energy*1.38));
}
void main(){
    vec2 uv=gl_FragCoord.xy/res;
    float ratio=res.x/res.y;
    vec2 view=(uv-.5)*vec2(ratio,1.);
    // Inverse projection to the sky dome. Camera pitches towards the horizon.
    vec2 sky=(view-look)/(1.+.13*push);
    float x=sky.x, y=sky.y+.5;
    float low=exp(-max(y,0.)*4.25);
    vec3 c=vec3(.006,.014,.040)+vec3(.083,.167,.268)*low;
    c+=vec3(.034,.074,.122)*exp(-3.*x*x-5.*y*y);
    if(photoAspect>0.){
        vec2 size=vec2(max(ratio,photoAspect),max(1.,ratio/photoAspect));
        vec2 coord=vec2(x/size.x+.5,1.-y/size.y);
        vec3 pic=texture2D(photo,clamp(coord,0.,1.)).rgb;
        float edge=smoothstep(0.,.12,min(coord.x,1.-coord.x))*smoothstep(0.,.05,coord.y);
        c=mix(c,pic,edge);
    }
    vec2 v=view-lightPos;
    float d=length(v);
    vec2 cloud=(view-look*.86)/(1.+.53*push);
    cloud.x+=age*.0038;
    // Separate wind and perspective rates for the two heights of cirrus.
    vec2 st=vec2(cloud.x*2.8,cloud.y*5.+0.36*sin(3.5*cloud.x))+vec2(41.,25.);
    float f=gas(st);
    float wisp=gas(st*vec2(1.7,3.6)+f*2.15-vec2(.009*age,0.));
    float bank=smoothstep(.30,.91,.42-cloud.y+.49*abs(cloud.x)+.13*sin(cloud.x*8.));
    float veil=smoothstep(.475,.82,wisp*.65+f*.35)*(.045+.38*bank)*(photoAspect>0.?.49:1.);
    c+=veil*vec3(.32,.42,.56)*(.23+low*1.2);
    c+=vec3(.64,.46,.27)*brightness*exp(-d*6.)*(.064+veil*2.8);
    if(y<.25){
        
        for(int i=0;i<4;i++){
            float k=float(i);
            float u=(view.x-look.x*(1.+k*.28))/(1.+push*(.18+.24*k));
            float peak=(ridge(u*(5.-k*.67)+k*13.+1.5)*(.04+.009*k)
                +.032-.042*k+abs(u)*(.042+.052*k))* (1.+push*.14*k);
            if(photoAspect>0.)peak-=.058;
            vec3 tone=mix(vec3(.065,.107,.169),vec3(.005,.013,.028),k/3.);
            c=mix(c,tone,1.-smoothstep(peak-.001,peak+.001,y));
        }
    }
    c*=1.-.34*dot(view,view);
    c+=beacon(v);
    c+=(texture2D(noiseTex,gl_FragCoord.xy/256.).r-.5)*.013;
    gl_FragColor=vec4(c,1.);
}
