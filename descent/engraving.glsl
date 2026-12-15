// The last shot uses the vacant cloud texture unit. All measurements on
// the engraving use the original 2:1 aspect ratio, origin at top left.
uniform vec4 printBox;
uniform float inkTime;
vec3 dedication(vec2 uv, vec2 starOffset){
    vec2 page=vec2(uv.x,1.-uv.y);
    vec2 q=(page-printBox.xy)/printBox.zw;
    // Extend the unprinted stock into the margins of taller or wider screens.
    vec2 fiber=abs(fract(page*vec2(1.25,1.08))-.5)*vec2(.70,1.85)+.017;
    vec3 paper=texture2D(cloudMap,fiber).rgb;
    vec3 etch=texture2D(cloudMap,q).rgb;
    vec2 border=min(q,1.-q);
    float inside=smoothstep(.0,.026,border.x)*smoothstep(0.,.034,border.y);
    float gold=smoothstep(.025,.25,etch.r-etch.b);
    vec2 d=(q-vec2(.589,.748))*vec2(2.,1.);
    float distanceFromManger=length(d);
    float edge=1.55*inkTime-distanceFromManger-.056*noise(72.*q);
    float engraved=smoothstep(-.26,.18,edge);
    float foil=exp(-edge*edge*17.);
    float warmth=.06+.035*sin(age*1.14);
    vec3 sheen=vec3(1.,.805,.44)*(.57*foil+warmth*exp(-distanceFromManger*3.));
    vec3 surface=mix(paper,etch+sheen*gold,inside*engraved);
    surface+=beacon(starOffset/.43)*.87;
    return surface;
}
