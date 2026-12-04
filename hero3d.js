/* Hero particle animation: gear pair -> sphere -> ball bearing -> robot arm. Plain canvas, no libraries. */
(function(){
var N=3400,TAU=Math.PI*2,fr=function(x){return x-Math.floor(x)},RND=Math.random;
function prof(k){return k<0.12?k/0.12:k<0.42?1:k<0.54?1-(k-0.42)/0.12:0}
/* sample from weighted generators -> {b:body ids, l:local xyz} */
function sample(parts){var b=new Uint8Array(N),l=new Float32Array(N*3),tot=0,i;for(i=0;i<parts.length;i++)tot+=parts[i][0];for(i=0;i<N;i++){var u=RND()*tot,k=0;while(u>parts[k][0]){u-=parts[k][0];k++}var p=parts[k][2]();b[i]=parts[k][1];l[i*3]=p[0];l[i*3+1]=p[1];l[i*3+2]=p[2]}return{b:b,l:l}}
function extGearParts(body,Z,m,h,w,spokes){var rp=Z*m/2,ra=rp+m,rf=rp-1.25*m,rim=rf-0.12,hub=Math.max(0.18,rp*0.28);var A=w;var P=[
 [A*30,body,function(){var t=RND()*TAU,rmax=rf+(ra-rf)*prof(fr(t*Z/TAU)),r=rim+(rmax-rim)*Math.sqrt(RND());return[r*Math.cos(t),r*Math.sin(t),RND()<0.5?h:-h]}],
 [A*34,body,function(){var t=RND()*TAU,r=rf+(ra-rf)*prof(fr(t*Z/TAU));return[r*Math.cos(t),r*Math.sin(t),(2*RND()-1)*h]}],
 [A*10,body,function(){var t=RND()*TAU,r=hub*0.45+RND()*hub*0.55;return[r*Math.cos(t),r*Math.sin(t),RND()<0.5?h*1.3:-h*1.3]}],
 [A*6,body,function(){var t=RND()*TAU,r=RND()<0.5?rim:hub;return[r*Math.cos(t),r*Math.sin(t),(2*RND()-1)*h]}]];
 if(spokes)P.push([A*14,body,function(){var s=Math.floor(RND()*spokes),a=s*TAU/spokes+0.3,l=hub+RND()*(rim-hub),q=(RND()-0.5)*0.14;return[l*Math.cos(a)-q*Math.sin(a),l*Math.sin(a)+q*Math.cos(a),RND()<0.5?h*0.7:-h*0.7]}]);
 else P.push([A*14,body,function(){var t=RND()*TAU,r=hub+RND()*(rim-hub);return[r*Math.cos(t),r*Math.sin(t),RND()<0.5?h*0.6:-h*0.6]}]);return P}
function _unused_ring(body,Z,m,h,w){var rp=Z*m/2,rt=rp-m,rr=rp+1.25*m,ro=rr+0.16;return[
 [w*45,body,function(){var t=RND()*TAU,rin=rr-(rr-rt)*prof(fr(t*Z/TAU)),r=rin+(ro-rin)*Math.sqrt(RND());return[r*Math.cos(t),r*Math.sin(t),RND()<0.5?h:-h]}],
 [w*30,body,function(){var t=RND()*TAU,r=rr-(rr-rt)*prof(fr(t*Z/TAU));return[r*Math.cos(t),r*Math.sin(t),(2*RND()-1)*h]}],
 [w*25,body,function(){var t=RND()*TAU;return[ro*Math.cos(t),ro*Math.sin(t),(2*RND()-1)*h]}]]}
function mk(parts,fill){var s=sample(parts);return{fill:function(t,o){fill(t,s,o)}}}
function rot2(s,o,i,a,cx,cy,cz){var x=s.l[i*3],y=s.l[i*3+1],c=Math.cos(a),n=Math.sin(a);o[i*3]=cx+x*c-y*n;o[i*3+1]=cy+x*n+y*c;o[i*3+2]=cz+s.l[i*3+2]}
/* 1. Gear pair */
function gearPair(){var m=0.13,Z1=18,Z2=12,d=(Z1+Z2)*m/2,c1=-0.8,c2=c1+d;var b1=-0.27*TAU/Z1,b2=Math.PI-0.77*TAU/Z2;
 var P=extGearParts(0,Z1,m,0.2,1.3,5).concat(extGearParts(1,Z2,m,0.2,0.75,0));
 return mk(P,function(t,s,o){var w=t*0.5,a1=b1+w,a2=b2-w*Z1/Z2;for(var i=0;i<N;i++){if(s.b[i]==0)rot2(s,o,i,a1,c1,0,0);else rot2(s,o,i,a2,c2,0,0)}})}
/* 4. Ball bearing */
function bearing(){function tor(R,r){return function(){var u=RND()*TAU,v=RND()*TAU;return[(R+r*Math.cos(v))*Math.cos(u),(R+r*Math.cos(v))*Math.sin(u),r*Math.sin(v)*1.3]}}var P=[[28,0,tor(1.6,0.15)],[22,1,tor(0.82,0.13)]];for(var i=0;i<12;i++){(function(i){P.push([4,2,function(){var z=2*RND()-1,t=RND()*TAU,q=Math.sqrt(1-z*z),a=i/12*TAU;return[1.21*Math.cos(a)+0.22*q*Math.cos(t),1.21*Math.sin(a)+0.22*q*Math.sin(t),0.22*z]}])})(i)}
 return mk(P,function(t,s,o){var wi=t*0.8,wc=wi*0.82/(0.82+1.6);for(var i=0;i<N;i++){var bb=s.b[i];rot2(s,o,i,bb==0?0:bb==1?wi:wc,0,0,0)}})}
/* 5. Sphere */
function sphere(){var a=new Float32Array(N*3);for(var i=0;i<N;i++){var y=1-2*(i+0.5)/N,r=Math.sqrt(1-y*y),th=i*2.39996;a[i*3]=Math.cos(th)*r*1.6;a[i*3+1]=y*1.6;a[i*3+2]=Math.sin(th)*r*1.6}return{fill:function(t,o){var c=Math.cos(t*0.3),n=Math.sin(t*0.3);for(var i=0;i<N;i++){var x=a[i*3],z=a[i*3+2];o[i*3]=x*c-z*n;o[i*3+1]=a[i*3+1];o[i*3+2]=x*n+z*c}}}}
/* 6. Industrial robot arm (forward kinematics) */
function robotArm(){
 function cyl(body,r,y0,y1,axis,w){return[w,body,function(){var t=RND()*TAU,cap=RND()<0.35,y=y0+(y1-y0)*(cap?(RND()<0.5?0:1):RND()),q=cap?r*Math.sqrt(RND()):r;var a=q*Math.cos(t),b=q*Math.sin(t);return axis=='z'?[a,b,y]:[a,y,b]}]}
 function box(body,w,d,y0,y1,wt,taper){return[wt,body,function(){var f=Math.floor(RND()*6),u=RND()*2-1,v=RND()*2-1,y=y0+(y1-y0)*RND(),s=1-(taper||0)*(y-y0)/(y1-y0);var hw=w/2*s,hd=d/2*s;if(f<2)return[f?hw:-hw,y,v*hd];if(f<4)return[u*hw,y,f==3?hd:-hd];var yy=f==4?y0:y1;var s2=1-(taper||0)*(yy-y0)/(y1-y0);return[u*w/2*s2,yy,v*d/2*s2]}]}
 var L1=1.35,L2=1.15;var P=[
  cyl(0,0.75,-1.7,-1.45,'y',10), cyl(0,0.55,-1.45,-1.3,'y',5),
  cyl(1,0.45,-1.3,-0.95,'y',8), box(1,0.5,0.62,-0.95,-0.7,5,0),
  cyl(2,0.27,-0.36,0.36,'z',8), box(2,0.36,0.3,0,L1,16,0.25),
  cyl(3,0.22,-0.3,0.3,'z',6), box(3,0.28,0.24,0,L2,13,0.3),
  cyl(4,0.14,-0.18,0.18,'z',4), box(4,0.16,0.16,0,0.28,3,0),
  box(4,0.05,0.22,0.28,0.55,3,0), [3,4,function(){var s=RND()<0.5?1:-1;return[s*0.1+(RND()-0.5)*0.04,0.55+RND()*0.25,(RND()-0.5)*0.12]}]];
 var sh=sample(P);
 return{fill:function(t,o){var q0=Math.sin(t*0.45)*0.9,q1=-0.45+Math.sin(t*0.6)*0.3,q2=-1.15+Math.sin(t*0.75+1)*0.4,q3=-0.55+Math.sin(t*0.9+2)*0.5;
  var c0=Math.cos(q0),s0=Math.sin(q0),A=[q1,q1+q2,q1+q2+q3];
  var J=[[0,-0.82]];J.push([J[0][0]-Math.sin(A[0])*L1,J[0][1]+Math.cos(A[0])*L1]);J.push([J[1][0]-Math.sin(A[1])*L2,J[1][1]+Math.cos(A[1])*L2]);
  for(var i=0;i<N;i++){var bb=sh.b[i],x=sh.l[i*3],y=sh.l[i*3+1],z=sh.l[i*3+2];
   if(bb>=2){var k=bb-2,ca=Math.cos(A[k]),sa=Math.sin(A[k]);var X=x*ca-y*sa,Y=x*sa+y*ca;x=J[k][0]+X;y=J[k][1]+Y}
   if(bb>=1){var nx=x*c0+z*s0,nz=-x*s0+z*c0;x=nx;z=nz}
   o[i*3]=x*0.95-0.3*c0;o[i*3+1]=y*0.95+0.15;o[i*3+2]=z*0.95+0.3*s0}}}}

var ORDER=[gearPair(),sphere(),bearing(),robotArm()];
var cv=document.getElementById('hero3d'); if(!cv||!cv.getContext) return;
var ctx=cv.getContext('2d'),W,H;
function size(){var d=Math.min(2,window.devicePixelRatio||1),r=cv.getBoundingClientRect();W=r.width;H=r.height;cv.width=W*d;cv.height=H*d;ctx.setTransform(d,0,0,d,0,0)}
size();window.addEventListener('resize',size);
var light=new Uint8Array(N);for(var i=0;i<N;i++)light[i]=RND()<0.2?1:0;
var A=new Float32Array(N*3),B=new Float32Array(N*3),t=0,running=true,visible=true;
function draw(){var per=6,n=ORDER.length,sg=Math.floor(t/per)%n,nx=(sg+1)%n,k=fr(t/per),e=k<0.7?0:(k-0.7)/0.3,ee=e*e*(3-2*e);
 ORDER[sg].fill(t,A);if(ee>0)ORDER[nx].fill(t,B);
 var ry=Math.sin(t*0.25)*0.6,rx=0.3+Math.sin(t*0.2)*0.15,cy=Math.cos(ry),sy=Math.sin(ry),cx=Math.cos(rx),sx=Math.sin(rx),sc=Math.min(W*0.24,H*0.3),f=6.5;
 ctx.clearRect(0,0,W,H);
 for(var i=0;i<N;i++){var j=i*3,x=A[j],y=A[j+1],z=A[j+2];if(ee>0){x+=(B[j]-x)*ee;y+=(B[j+1]-y)*ee;z+=(B[j+2]-z)*ee}
  var x1=x*cy+z*sy,z1=-x*sy+z*cy,y1=y*cx-z1*sx,z2=y*sx+z1*cx,p=f/(f-z2),d=Math.max(0,Math.min(1,(z2+1.8)/3.6)),al=0.4+0.55*d;
  ctx.fillStyle=light[i]?'rgba(223,230,245,'+al+')':'rgba(74,111,181,'+al+')';var s=(1.3+d*1.3)*p;ctx.fillRect(W/2+x1*sc*p-s/2,H/2-y1*sc*p-s/2,s,s)}}
if(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches){t=1;draw();return}
if('IntersectionObserver' in window)new IntersectionObserver(function(en){visible=en[0].isIntersecting}).observe(cv);
document.addEventListener('visibilitychange',function(){running=!document.hidden});
(function loop(){if(running&&visible){t+=0.016;draw()}requestAnimationFrame(loop)})();
})();
