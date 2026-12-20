// Original 24 fps eclipse loop. Render to RGB24 on stdout.
#include <cmath>
#include <cstdio>
#include <algorithm>
using namespace std;
const int W=1144,H=480;
unsigned char frame[H][W][3];
double grain(int x,int y){
 unsigned n=unsigned(x)*12347u+unsigned(y)*71237u;
 n=(n^(n>>13))*2246822519u;return (n^(n>>15))/4294967296.;
}
double noise(double x,double y){
 int i=floor(x),j=floor(y); x-=i;y-=j;
 x*=x*(3-2*x);y*=y*(3-2*y);
 return (grain(i,j)*(1-x)+grain(i+1,j)*x)*(1-y)+(grain(i,j+1)*(1-x)+grain(i+1,j+1)*x)*y;
}
int main(){
 for(int f=0;f<432;f++){
 double t=f*6.283185307/432.,zoom=1.1-.27*cos(t);
 for(int i=0;i<W;i++){
 double x=(i-W/2.)/H/zoom+.29*sin(t);
 double ridge[5];
 for(int k=0;k<5;k++){
 double u=(i+sin(t)*(30+25*k))/zoom*.005;
 ridge[k]=312+34*k;
 for(int a=1;a<128;a*=2)ridge[k]+=100*(noise(u*a,43*k+a)-.5)/pow(a,.82);
 }
 for(int j=0;j<H;j++){
 double y=(j-191.)/H/zoom,d=sqrt(x*x+y*y),r=d-.213;
 double a=atan2(y,x),b=sin(a+t)*5,c=cos(a+t)*5;
 double flare=.25+noise(b,c)*.85+.52*noise(5*b,5*c)+.31*noise(27*b,27*c);
 double corona=exp(-abs(r)*12/flare)*flare+3*exp(-abs(r)*300);
 double h=exp(-abs(y-.26)*10);
 double hot=exp(-hypot(x-.213*cos(t),y-.213*sin(t))*36);
 double star=grain(int(x*660+1600),int(y*660+800))>.998?grain(i,j)*.8:0;
 double v=corona+hot*5;
 double red=8+180*v+150*h+star*250,green=12+72*v*v+50*h+star*245,blue=30+21*v*v+star*255;
 if(r<0){red=8+190*exp(r*138);green=5+60*exp(r*138);blue=12+20*exp(r*100);}
 for(int k=0;k<5;k++)if(j>ridge[k]){
 double fog=exp(-.63*k)*(.27+min(1.,(j-ridge[k])/68.))*(.4+h);
 red=4+94*fog;green=6+54*fog;blue=12+65*fog;
 }
 double color[]={red,green,blue};
 for(int k=0;k<3;k++)frame[j][i][k]=min(255.,color[k]+grain(i,j+f)*3);
 }}
 fwrite(frame,1,sizeof(frame),stdout);
 }
}
