uniform sampler2D road,matte;
uniform vec4 ridge;
uniform vec2 roadSize;
uniform float travel;

// Keep the original skyline, town and windows in world space.
// Only the lower slopes and the path change as the camera crests the hill.
vec3 lowerValley(vec2 uv, vec3 distant,float mist){
    vec2 st=(uv-village)/roadSize+vec2(.790,.361);
    vec2 tex=vec2(st.x,1.-st.y);
    vec3 art=texture2D(road,tex).rgb;
    vec2 offset=(st-vec2(.661,.203))*vec2(1.777,1.);
    float radius=length(offset);
    float oil=.88+.09*sin(age*5.1)+.055*sin(age*9.3+.72)+.025*sin(age*15.1);
    vec3 lamp=vec3(1.,.50,.125)*(.54*exp(-130.*radius)+.14*exp(-26.*radius));
    float slope=smoothstep(.474,.544,st.x);
    float window=1.-smoothstep(.246,.335,st.y+.019*(mist-.5));
    float reveal=smoothstep(.055,.43,travel);
    float weight=reveal*slope*window;
    float vapor=exp(-abs(st.y-.254)*22.)*smoothstep(.22,.77,mist);
    vec3 ground=art*vec3(.87,.925,1.02)+oil*lamp+vec3(.050,.071,.093)*vapor;
    vec3 base=mix(distant,ground,weight);
    // A low bank of mist lies between the shepherd and the caravan.
    float pass=sin(3.14159*smoothstep(0.,.62,travel));
    float bank=exp(-abs(st.y-.186)*9.)*smoothstep(.18,.78,mist);
    return mix(base,vec3(.18,.265,.385),bank*pass*.51);
}
vec4 nearRidge(vec2 uv){
    vec2 tex=(uv-ridge.xy)/ridge.zw;
    tex.y=1.-tex.y;
    if(tex.x<0. || tex.y<0. || tex.x>.765 || tex.y>1.)return vec4(0.);
    vec3 cloth=texture2D(road,tex).rgb;
    float alpha=texture2D(matte,tex).a;
    float feather=1.-smoothstep(.40,.67,tex.x);
    // Preserve the edge light along the shoulder. Blue sky in the gaps
    // between the trailing threads remains transparent.
    float wool=1.-smoothstep(.04,.115,cloth.b-cloth.r);
    if(tex.y<.53 && tex.x<.361 && tex.x>.092){
        float fringe=1.-smoothstep(.1,.205,tex.x);
        alpha=mix(alpha,wool,max(fringe*step(.365,tex.y),.0));
    }
    float light=.98+.035*sin(age*.94);
    vec3 tone=cloth*mix(vec3(.91,.955,1.01),vec3(1.,1.,1.02),feather)*light;
    return vec4(tone,alpha);
}
