// Tellshade orthographic mesh renderer. Coordinates are in the fixed lamp frame.
// The hollow glass stores both intersections with the outer shell and cavity.
typedef unsigned int U;
typedef struct {float x,y,z;} V;
typedef struct {float x,y,z,nx,ny,nz,u,v;} Vertex;
typedef struct {float z,u,v,nx,ny,nz;} Hit;
#define N 1100
#define P (N*N)
#define M 65536
#define min(a,b) __builtin_fminf(a,b)
#define max(a,b) __builtin_fmaxf(a,b)
#define abs(a) __builtin_fabsf(a)
#define sq(a) __builtin_sqrtf(a)
static Vertex v[M];
static U ind[M*6],tex[2048*1024],out[P],surface[P];
static float mat[25],depth[P],low[P],high[P];
static Hit front[P],back[P];
static int w,light,glass;
static float cx,cy,scale,lx;
__attribute__((export_name("vertex"))) void* vertex(){return v;}__attribute__((export_name("indexData"))) void* indexData(){return ind;}__attribute__((export_name("matrix"))) void* matrix(){return mat;}__attribute__((export_name("pixels"))) void* pixels(){return out;}__attribute__((export_name("texture"))) void* texture(){return tex;}
static inline float clamp(float a){return min(1,max(a,0));}
static inline float square(float x){return x*x;}
static inline float smooth(float a){a=clamp(a);return a*a*(3-2*a);}
static inline V rgb(float x,float y,float z){return (V){x,y,z};}
static inline V color(U x){return rgb(x&255,(x>>8)&255,(x>>16)&255);}
static inline V mix(V a,V b,float t){t=clamp(t);return rgb(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t,a.z+(b.z-a.z)*t);}
static inline V shade(V a,float s,float b){return rgb(a.x*s+b,a.y*s+b,a.z*s+b);}
static inline U pack(V c){return 0xff000000u|(U)max(0,min(255,c.x))|((U)max(0,min(255,c.y))<<8)|((U)max(0,min(255,c.z))<<16);}
static inline float noise(U k){k^=k>>16;k*=0x7feb352d;k^=k>>15;k*=0x846ca68b;k^=k>>16;return (k&65535)*.000015259f;}
static inline float bell(float n){return 1/(1+n*n);}
static inline V ivory(){return rgb(255,233,192);}
__attribute__((export_name("start"))) void start(int width,float zoom,float x,float y,float lamp,int bowl){
 w=width;scale=w/538.f*zoom;cx=w*(.5f+x);cy=w*(.5f+y);lx=lamp;glass=bowl;
 for(int i=0;i<w*w;i++){
  depth[i]=-9999;
  if(glass){front[i].z=high[i]=-9999;back[i].z=low[i]=9999;}
 }
}
static inline V baseShade(int mode,V col,float nx,float ny,float nz,float u,float t,int i){
 float key=nx*lx+ny*.48f+nz*.61f;
 float shine=nx*lx*.54f+ny*.32f+nz*.88f;
 float band=clamp((key+.45f)*.79f),glint=smooth((shine-.915f)*15);
 float grain=noise(i)-.5f;
 if(mode==4)return col;
 if(mode==5){
  float stripe=.23f*bell((key-.11f)*9)+.53f*bell((shine-.95f)*22);
  return mix(shade(col,.55f+.57f*band,grain*7),ivory(),stripe+.34f*glint);
 }
 if(mode==6)return mix(shade(col,.79f+.23f*band,grain*11),rgb(255,217,154),glint*.058f);
 if(mode==7)return mix(shade(col,.49f+.58f*band,grain*4),rgb(255,245,202),.24f*glint+.58f*smooth((shine-.985f)*55));
 if(mode==8)return mix(rgb(72,95,114),ivory(),.18f+.34f*bell((nx-lx*.55f)*7)+.09f*ny);
 if(mode==9)return mix(shade(col,.56f+.52f*band,grain*8),ivory(),.14f*glint);
 return mix(shade(col,.57f+.50f*band,grain*5),ivory(),.12f*glint);
}
__attribute__((export_name("mesh"))) void mesh(int count,int num,int mode,U base,int tw,int th){
 for(int i=0;i<count;i++){
  Vertex a=v[i];float x=a.x,y=a.y,z=a.z;
  v[i]=(Vertex){cx+scale*(mat[0]*x+mat[4]*y+mat[8]*z+mat[12]),cy-scale*(mat[1]*x+mat[5]*y+mat[9]*z+mat[13]),mat[2]*x+mat[6]*y+mat[10]*z+mat[14],
   mat[16]*a.nx+mat[19]*a.ny+mat[22]*a.nz,mat[17]*a.nx+mat[20]*a.ny+mat[23]*a.nz,mat[18]*a.nx+mat[21]*a.ny+mat[24]*a.nz,a.u,a.v};
 }
 for(int j=0;j<num;j+=3){
  Vertex a=v[ind[j]],b=v[ind[j+1]],c=v[ind[j+2]];
  float X=b.x-a.x,Y=b.y-a.y,A=c.x-a.x,B=c.y-a.y;
  float den=X*B-Y*A;
  if(abs(den)<.00001f)continue;
  int left=max(0,min(a.x,min(b.x,c.x))),right=min(w-1,max(a.x,max(b.x,c.x))+.5f);
  int top=max(0,min(a.y,min(b.y,c.y))),bot=min(w-1,max(a.y,max(b.y,c.y))+.5f);
  float dx=B/den,dy=-A/den,ex=-Y/den,ey=X/den;
  for(int y=top;y<=bot;y++){
   float q=dx*(left-a.x)+dy*(y-a.y),r=ex*(left-a.x)+ey*(y-a.y);
   for(int x=left;x<=right;x++,q+=dx,r+=ex){
    float h=1-q-r;
    if(q<-.00002f||r<-.00002f||h<-.00002f)continue;
    int i=y*w+x;
    #define field(k) (a.k*h+b.k*q+c.k*r)
    float z=field(z);
    if(mode==2){high[i]=max(z,high[i]);low[i]=min(z,low[i]);continue;}
    if(mode==1){
     Hit f={z,field(u),field(v),field(nx),field(ny),field(nz)};
     if(z>front[i].z)front[i]=f;
     if(z<back[i].z)back[i]=f;
     continue;
    }
    if(z<depth[i])continue;
    float u=field(u),t=field(v);
    U paint=base;
    if(tw){
     int ix=min(tw-1,max(0,u*(tw-1)+.5f)),iy=min(th-1,max(0,(1-t)*(th-1)+.5f));
     paint=tex[iy*tw+ix];if((paint>>24)<100)continue;
    }
    float nx=field(nx),ny=field(ny),nz=field(nz);
    float l=1/sq(max(.000001f,nx*nx+ny*ny+nz*nz));if(nz<0)l=-l;
    depth[i]=z;surface[i]=pack(baseShade(mode,color(paint),nx*l,ny*l,nz*l,u,t,i));
   }
  }
 }
}
static inline V pigment(Hit a,V c,float alpha,V lip,float prints){
 if(a.v<.0001f||a.v>1)return c;
 int x=(int)(a.u*2048)&2047,y=(int)((1-a.v)*1023);
 U p=tex[2048*y+x];
 if(!p)return c;
 float gl=bell((a.nx+lx*.68f)*5+(a.ny*.6f));
 float f=(p>>8)&255;
 if(prints>1)f+=((p>>16)&255);
 if(prints>0)c=mix(c,ivory(),(.025f+.30f*gl)*f*(alpha/255));
 if((p&255)&&lip.x>0)c=mix(c,shade(lip,1.13f,9),alpha*(p&255)/212.f);
 return c;
}
static inline V backdrop(float x,float y,float sh,float elev){
 float d=square((x+lx*112)*.0026f)+square((y-72)*.0024f);
 float a=1/(1+d);
 V bg=rgb(17+29*a,26+31*a,27+25*a);
 float s=bell((y+241-elev)*.051f)*bell((x+lx*41)*.006f);
 return shade(bg,1-sh*.69f*s,0);
}
static inline int clear(int i,int delta){
 if(i+delta<0||i+delta>=w*w)return 1;
 return front[i+delta].z<-9000;
}
__attribute__((export_name("finish"))) void finish(float gx,float gy,float gz,float level,U lip,float prints,float sh,float lift,int transparent,int bottle){
 V stain=color(lip);
 int d=max(1,scale*3.6f+.5f),line=max(1,scale*1.38f+.4f);
 for(int iy=0;iy<w;iy++)for(int ix=0;ix<w;ix++){
  int i=iy*w+ix;float x=(ix-cx)/scale,y=(cy-iy)/scale;
  int opaque=depth[i]>-9000,inside=glass&&front[i].z>-9000;
  if(transparent&&!opaque&&!inside){out[i]=0;continue;}
  V bg=backdrop(x,y,sh,lift),c=bg;
  if(opaque){
   c=color(surface[i]);
   int j=line;
   if(i>j*w&&i<w*w-j*w&&(depth[i-j]<depth[i]-10||depth[i+j]<depth[i]-10||depth[i-j*w]<depth[i]-10||depth[i+j*w]<depth[i]-10))
    c=mix(c,glass?ivory():rgb(51,26,24),glass?.78f:.71f);
  }
  if(inside&&front[i].z>depth[i]+.3f){
   Hit a=front[i],b=back[i];
   float nx=a.nx,ny=a.ny,nz=a.nz;
   float air=clamp((nz-.02f)*6);
   float u=x*gx+y*gy-level,near=u+high[i]*gz,far=u+low[i]*gz;
   float liquid=0,cap=0,border=0;
   if(high[i]>-9000&&min(near,far)<=0){
    float thick=high[i]-low[i];
    liquid=clamp((thick-1)*.22f);
    if(near>=0&&far<=0)cap=clamp((near+.08f)*2);
    border=max(0,1-min(abs(near),abs(far))*.56f);
   }
   if(!opaque){
    float refr=1-nz;
    int jx=max(0,min(w-1,ix-scale*nx*39*refr)),jy=max(0,min(w-1,iy+scale*ny*23*refr));
    int j=jx+jy*w;
    c=depth[j]>-9000&&depth[j]<a.z?color(surface[j]):backdrop(x-nx*39*refr,y-ny*23*refr,sh,lift);
   }
   float side=square(1-abs(nz)),key=bell((nx+lx*.12f)*4.65f);
   float v=a.v;
   int open=a.nx*a.nx+a.ny*a.ny+a.nz*a.nz<.1f;
   if(open){nx=-b.nx;ny=-b.ny;nz=-b.nz;side=square(1-abs(nz));key=bell((nx+lx*.12f)*4.65f);}
   V tint=bottle?rgb(53,99,67):rgb(105,138,160);
   c=mix(c,tint,bottle?.61f:open?.06f:.27f+side*.43f);
   if(!open)c=mix(c,ivory(),.17f*key+.18f*side);
   if(b.v>0)c=pigment(b,c,.58f,stain,prints);
   if(liquid>0){
    float warm=bell((nx-lx*.39f)*3);
    V wine=rgb(72+80*warm+44*nx*nx,17+20*warm+14*nx*nx,33+18*warm);
    wine=mix(wine,rgb(150,38,54),cap*.96f);
    wine=mix(wine,rgb(232,113,89),smooth(border*1.54f));
    c=mix(c,wine,liquid*.988f);
   }
   if(!open){
    float taper=clamp((.49f-v)*5);
    float L=nx*lx+ny*.17f+taper*.028f,R=-nx*lx+ny*.23f;
    float streak=smooth((L-.678f)*92)*smooth((.833f-L-taper*.20f)*93)*smooth((v-.267f)*8)*smooth((.962f-v)*195);
    float fine=smooth((.021f-abs(R-.853f))*97)*smooth((.917f-v)*65)*smooth((v-.467f)*64);
    c=mix(c,ivory(),air*(.51f*streak+fine+.08f*side));
    if(v>0&&lip+prints>0)c=pigment(a,c,1,stain,prints);
   }
   if(clear(i,d)||clear(i,-d)||clear(i,d*w)||clear(i,-d*w))c=mix(c,ivory(),.96f);
  }
  float g=noise(i)*3.8f-1.9f;
  out[i]=pack(shade(c,1,g));
 }
}
