// All coordinates are measured on the 1672 × 941 shelter plate, with y down.
uniform sampler2D stable;
uniform vec4 shot; // image width and height on screen, top edge, approach
uniform vec3 cues; // warmth, letter, verse

float eave(float x){
    if (x<.219) return mix(.424,.325,smoothstep(.052,.219,x));
    if (x<.396) return mix(.325,.255,(x-.219)/.177);
    if (x<.517) return mix(.255,.213,(x-.396)/.121);
    if (x<.74) return mix(.213,.325,(x-.517)/.223);
    return mix(.325,.428,smoothstep(.74,.875,x));
}
vec2 artwork(vec2 uv){
    return vec2(.515+(uv.x-.5)/shot.x, (1.-uv.y-shot.z)/shot.y);
}
float roofMask(vec2 p,vec3 ink){
    float edge=eave(p.x);
    float hard=smoothstep(edge-.009,edge+.016,p.y);
    float straw=(1.-smoothstep(.025,.10,ink.b-ink.r))*smoothstep(edge-.040,edge,p.y);
    float wall=smoothstep(.05,.089,p.x)*(1.-smoothstep(.84,.88,p.x));
    return mix(smoothstep(.31,.54,p.y),max(straw,hard),wall);
}
float sq(float x){return x*x;}
vec3 nativity(vec2 uv,vec3 background,inout float glare){
    vec2 p=artwork(uv);
    vec3 ink=texture2D(stable,p).rgb;
    float edge=min(p.x,1.-p.x);
    float mask=roofMask(p,ink);
    float shade=1.-smoothstep(.0,.24,shot.w);
    float night=smoothstep(.0,.73,shot.w);
    float sky=smoothstep(.12,.92,shot.w)*smoothstep(.02,.30,p.y);
    float cover=clamp(night*mask+sky*(1.-mask),0.,1.);
    float sides=smoothstep(.001,.067,edge);
    float ground=smoothstep(.27,.62,p.y);
    glare*=1.-mask*night*sides;
    vec3 cold=vec3(.17,.33,.56)*dot(ink,vec3(.31,.46,.23));
    vec2 trough=(p-vec2(.505,.717))*vec2(1.777,1.);
    float pool=exp(-dot(trough,trough)*5.);
    float opening=smoothstep(.0,.76,cues.x-.22*(1.-pool));
    // Return colour to the manger first, then to the faces and the straw.
    float lit=clamp(opening+sky*.77*(1.-mask),0.,1.);
    vec3 surface=mix(cold,ink,lit);
    float flame=length((p-vec2(.410,.783))*vec2(1.777,1.));
    float flutter=.49+.19*sin(age*4.33)+.12*sin(age*7.8)+.05*sin(age*14.);
    surface+=vec3(1.,.54,.14)*exp(-flame*15.)*flutter*.34*lit;
    surface*=1.+lit*pool*(.17+.036*flutter);
    surface+=vec3(.16,.078,.018)*pool*ink.r*cues.x;
    // Rim light touches the high point of the roof, never the faces.
    float rim=exp(-sq((p.y-eave(p.x))/.013)-sq((p.x-.515)/.101));
    surface+=vec3(.29,.20,.086)*rim*night*mask;
    surface*=sides;
    surface*=1.-.76*smoothstep(.79,1.,p.y)*cues.z;
    vec3 under=mix(background,vec3(.004,.011,.025),ground*night*(1.-sides));
    return mix(under,surface,cover);
}
