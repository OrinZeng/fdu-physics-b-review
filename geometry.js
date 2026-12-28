// All coordinates below are mathematical coordinates. Curves and labels use a common projection.
function diagram(code,id){
 if(code!=='calculus'&&code!=='linear')return '';
 let shapes='',cap='',x0=0,x1=1,y0=0,y1=1;
 const green='#11614f',red='#c9512d',grey='#81978d',blue='#4a648d';
 const X=x=>32+(x-x0)*430/(x1-x0),Y=y=>220-(y-y0)*194/(y1-y0);
 const pt=(x,y)=>X(x)+','+Y(y);
 const path=(d,c=green,fill='none',dash=false,w=2.5)=>{shapes+='<path d="'+d+'" fill="'+fill+'" stroke="'+c+'" stroke-width="'+w+'" '+(dash?'stroke-dasharray="5 5"':'')+'/>'};
 const seg=(x,y,a,b,c=green,dash=false,w)=>path('M'+pt(x,y)+'L'+pt(a,b),c,'none',dash,w);
 const poly=(points,fill,c='none')=>path('M'+points.map(p=>pt(...p)).join('L')+'Z',c,fill);
 const rect=(a,b,c,d,color)=>poly([[a,b],[a,d],[c,d],[c,b]],color);
 const dot=(x,y,c=red)=>shapes+='<circle cx="'+X(x)+'" cy="'+Y(y)+'" r="4.3" fill="'+c+'" stroke="#fff" stroke-width="1.4"/>';
 const text=(x,y,s,dx=0,dy=-10,c=green)=>shapes+='<text x="'+(X(x)+dx)+'" y="'+(Y(y)+dy)+'" text-anchor="middle" font-size="15" fill="'+c+'">'+s+'</text>';
 const axis=(a,b,c,d)=>{x0=a;x1=b;y0=c;y1=d;seg(a,0,b,0,grey,false,1);seg(0,c,0,d,grey,false,1)};
 const plot=(f,a,b,c=green,dash=false)=>path(Array.from({length:101},(_,i)=>{const x=a+(b-a)*i/100;return (i?'L':'M')+pt(x,f(x))}).join(''),c,'none',dash);
 const vec=(a,b,x,y,c=green)=>{seg(a,b,x,y,c);let theta=Math.atan2(Y(y)-Y(b),X(x)-X(a));let z=[-.43,.43].map(v=>[X(x)-11*Math.cos(theta+v),Y(y)-11*Math.sin(theta+v)].join(','));path('M'+z[0]+'L'+pt(x,y)+'L'+z[1],c)};
 const key=code[0]+id;
 switch(key){
 case 'c3a':
  axis(-1,4,-2,2);plot(x=>1.4*Math.sin(2*x-1),0,3.6);seg(0,0,3.6,0,blue,true);dot(.5,0);dot((Math.PI+1)/2,0);text(.52,0,'第一次穿过',34,24);text(2.08,0,'再次穿过',20,-25);cap='连续曲线能多次穿过同一条水平线。要从存在解推进到唯一解，还要加入严格单调等条件。';break;
 case 'c4b':
  axis(-.6,6,-.35,3);rect(0,0,4,2,'#d6e6dd');rect(4,0,4.6,2,'#efb998');rect(0,2,4,2.45,'#accadb');rect(4,2,4.6,2.45,'#cf592c');text(2,1,'uv',0,4);text(4.3,1,'v du',0,4);text(2,2.2,'u dv',0,3);text(4.3,2.45,'du dv');cap='乘积 uv 是矩形面积。两条边同时加长，新增两条窄带和右上角的小块。一阶微分只保留两条窄带。';break;
 case 'c10a':
  axis(-.18,1.4,-.15,1.25);rect(0,0,1,1,'#f8dccc');poly([[0,0],...Array.from({length:51},(_,i)=>[i/50,(i/50)**2]),[1,0]],'#bad9cb');plot(x=>x*x,0,1);text(.77,.28,'竖条',0,2);text(.28,.63,'横条');text(1,1,'(1, 1)',27,-3);cap='取 y=x²。在单位方块中，曲线下面的面积是 ∫ y dx，上面的面积是 ∫ x dy。两者相加等于 1，正是分部积分的边界项。';break;
 case 'c12a':
  axis(-.3,4,-.2,2.7);plot(x=>.3*x*x,0,2.9);seg(1,.3,2,1.2,red);seg(1,.3,2,.3,blue,true);seg(2,.3,2,1.2,blue,true);text(1.55,.3,'Δx',0,19,blue);text(2,.75,'Δy',20,2,blue);text(1.5,.75,'弦长',-27,-12,red);cap='缩小横向跨度，短弦越来越贴近曲线。把勾股关系用于每一小段再求和，就得到弧长积分。';break;
 case 'c13a':
  axis(-.7,8.8,-.2,1.2);for(const [a,b,c] of [[1,2,'#f2c29e'],[2,4,'#bad9cb'],[4,8,'#b1cadb']]){poly([[a,0],...Array.from({length:61},(_,i)=>[a+(b-a)*i/60,1/(a+(b-a)*i/60)]),[b,0]],c);text(a,0,a,0,19)}text(8,0,8,0,19);plot(x=>1/x,.9,8.5);text(5,.75,'y = 1/x');cap='从 1 到 2、2 到 4、4 到 8 的三块面积都等于 ln 2。图像虽然越来越低，尾部每次仍增加相同面积，所以积分发散。';break;
 case 'l1b':
  axis(-1,6,-.8,5);seg(-.35,-.7,2.45,4.9,grey,true);vec(0,0,2,4,green);vec(0,0,1,2,red);text(2,4,'(2, 4)',33,4);text(1,2,'(1, 2)',33,4,red);text(4.3,2.8,'两列共线');text(4.3,2.8,'秩 = 1',0,17);cap='两列都指向同一条直线。无论怎样选取系数，线性组合都无法离开这条直线。';break;
 case 'l2b':
  axis(-.6,4,-.25,1.8);poly([[0,0],[1,0],[3,1],[2,1]],'#c5dfcd',green);path('M'+[[0,0],[1,0],[1,1],[0,1],[0,0]].map(p=>pt(...p)).join('L'),blue,'none',true);vec(2,1.17,0,1.17,red);text(1,1.17,'逆变换：减去 2y',0,-12,red);cap='剪切保留高度。对每条水平线撤回原先的平移，实线平行四边形便恢复为虚线单位方块。';break;

 case 'c1a':case 'c2a':
  axis(-1,18,0,2.6);rect(0,1.6,18,2.4,'#cee2d376');seg(0,2,18,2,green,true);for(let i=1;i<18;i++)dot(i,2-2/i,i>5?green:red);
  text(14,2,'L = 2',0,-9);text(5,1.6,'N = 5',0,29,red);seg(5,0,5,1.6,red,true);
  cap='数列 2 − 2/n 的点从下方靠近 2。取 ε = 0.4，第 5 项落在边界，从第 6 项起每个点都在带内。';break;
 case 'c4a':case 'c6a':
  axis(-.25,2.5,-1.1,5);plot(x=>x*x,0,2.2);seg(0,0,2,4,blue,true);seg(0,-1,2.43,3.86,red);
  dot(1,1);dot(2,4,blue);dot(0,0,blue);text(1,1,'(1, 1)',21,18,red);text(2,4,'(2, 4)',32,-5,blue);text(.63,1.26,'弦',-5,-10,blue);text(2,3,'切线',38,4,red);
  cap='抛物线 y = x² 上，蓝色弦与橙色切线的斜率同为 2。橙色切点恰在 x = 1 处。';break;
 case 'c5a':
  axis(-11,11,-5,5);shapes+='<ellipse cx="'+X(0)+'" cy="'+Y(0)+'" rx="'+(X(5)-X(0))+'" ry="97" fill="none" stroke="'+green+'" stroke-width="2"/>';seg(0,0,3,4,blue);seg(2,4.75,10,-1.25,red);dot(3,4);text(3,4,'(3, 4)',34,-5);text(1.5,2,'半径',-35,-5,blue);text(8,0.25,'切线',14,-9,red);cap='半径是法向量。与 (3, 4) 垂直的方向 (4, −3) 正好给出斜率 −3/4。';break;
 case 'c7a':
  axis(-2.2,2.2,-2,2);plot(Math.sin,-2.1,2.1);plot(x=>x,-2,2,red,true);text(1.8,1.8,'x',20,4,red);text(1.7,Math.sin(1.7),'sin x',0,22);cap='在原点附近，正弦曲线和切线极难分开。离开原点后，三阶项带来的偏离才明显。';break;
 case 'c8a':
  axis(-.15,2,-.75,2);plot(x=>x*x-2,1.12,2);plot(x=>3*x-4.25,1.18,1.97,red);dot(1.5,.25);seg(1.5,0,1.5,.25,grey,true);dot(17/12,0);text(1.5,.25,'当前点',-46,-3,red);text(17/12,0,'下一次近似',0,25);cap='从当前点沿切线走到横轴，读取新横坐标。曲率决定这次线性近似留下多大误差。';break;
 case 'c9a':case 'c11a':
  axis(-.1,1.3,-.15,1.3);
  if(key==='c9a'){for(let i=0;i<10;i++)rect(i/10,0,(i+1)/10,.3+((i+.5)/10)**2*.8,i===9?'#eda47a':'#bad9cb');for(let i=1;i<10;i++)seg(i/10,0,i/10,.3+(i/10)**2*.8,'#fff',false,1);plot(x=>.3+.8*x*x,0,1.1);text(.95,0,'h',0,19,red);cap='最后一条橙色窄带就是面积的增量。把它除以宽度 h，得到该区间的平均高度。'}
  else{poly([[0,0],[1,1],...Array.from({length:51},(_,i)=>[1-i/50,(1-i/50)**2])],'#cce0d3');plot(x=>x*x,0,1.1);plot(x=>x,0,1.1,blue);seg(.55,.55**2,.55,.55,red,false,5);text(.39,.39,'y = x',-17,-13,blue);text(.78,.78**2,'y = x²',38,12);cap='橙色截线的两端到横轴的距离分别为 x 和 x²。绕横轴转一周，就得到有孔的截面。'}break;
 case 'c14a':case 'c15a':case 'c16a':
  if(key==='c14a'){axis(-1.5,1,-3,3);for(let j=-2;j<=2;j+=.5)for(let i=-1.4;i<1;i+=.2)seg(i-.055,j-.11*j,i+.055,j+.11*j,grey,false,1);for(const a of [-1,1])plot(x=>a*Math.exp(2*x),-1.45,.5,a>0?green:red);cap='方程 y′ = 2y 的方向场。上方曲线向右增长，下方曲线向右下降，横轴本身也是一条解。'}
  else if(key==='c15a'){axis(-.4,6.6,-2.4,2.4);plot(x=>2*Math.sin(x),0,6.28);seg(0,0,1,2,red,true);text(1,2,'起始斜率 2',-31,-9,red);cap='初值决定正弦曲线的振幅与相位。起点高度为零且切线向上，排除了负向起步的解。'}
  else{axis(-2.44,2.44,-1.1,1.1);plot(x=>Math.sqrt(1-x*x),-1,1);plot(x=>-Math.sqrt(1-x*x),-1,1,red);text(0,1,'p > 0',60,2);text(0,-1,'p < 0',60,2,red);text(1,0,'y = 1',35,-8);cap='横轴是高度 y，纵轴是斜率 p。圆的上半部表示上升，下半部表示下降，因此同一高度可能有两种斜率。'}break;
 case 'l1a':case 'l3a':case 'l3b':
  axis(-1,8,-.7,5);rect(0,0,1,1,'#f2c29e');poly([[0,0],[2,1],[3,4],[1,3]],'#95ceb48c',green);vec(0,0,2,1,red);vec(0,0,1,3,blue);text(2,1,'(2, 1)',33,4,red);text(1,3,'(1, 3)',-9,-10,blue);text(5.6,2.7,'有向面积',0,0);text(5.6,2.7,'2 × 3 − 1 × 1 = 5',0,28,red);cap='浅橙色单位方块的两条边分别被送到红、蓝向量。绿色平行四边形就是整个方块的像。';break;
 case 'l2a':case 'l4a':
  axis(-.6,9,-1.45,3.2);seg(0,3,3,0,blue);seg(0,-1,3.6,2.6,red);dot(2,1);text(2,1,'(2, 1)',30,3);text(1.2,3,'行 · 交点',25,-9);
  rect(4,-1.45,9,3.2,'#f4f7f2');seg(4.25,0,9,0,grey,false,1);seg(5,-1.45,5,3.2,grey,false,1);
  vec(5,0,7,2,blue);vec(7,2,8,1,red);vec(5,0,8,1);text(7,2,'(2, 2)',0,-7,blue);text(8,1,'(3, 1)',17,21);text(6.5,3,'列 · 向量之和');cap='左边的两条直线 x+y=3、x−y=1 相交于 (2, 1)。右边从原点先走两倍第一列，再走一倍第二列，到达目标 (3, 1)。两幅图的坐标含义不同。';break;
 case 'l4b':
  axis(-1,7,-.4,3.2);seg(-.4,-.4,3.2,3.2,grey);vec(0,0,3,1,green);vec(0,0,2,2,blue);seg(2,2,3,1,red,true);seg(1.82,1.82,2,1.64,red);seg(2,1.64,2.18,1.82,red);text(2,2,'p = (2, 2)',-30,-11,blue);text(3,1,'b = (3, 1)',49,6);text(2.6,1.4,'垂直残差',50,-12,red);cap='从 b 到直线的最短距离是垂线段。把垂足换成线上任何其他点，距离都将变成直角三角形的斜边。';break;
 case 'l5a':
  axis(-4,4,-1.8,1.8);seg(-1.7,-1.7,1.7,1.7,grey,true);vec(0,0,1.6,.4,red);vec(0,0,.4,1.6);seg(1.6,.4,.4,1.6,blue,true);text(1.6,.4,'原向量',35,0,red);text(.4,1.6,'镜像',-32,2);text(1.7,1.7,'y = x',30,4);cap='交换坐标即关于 y=x 反射。镜面方向不变，垂直方向翻转，对应两个特征值 1 和 −1。';break;
 case 'l5b':case 'l6a':
  if(key==='l5b')axis(-4,4,-1.8,1.8);else axis(-5,5,-2.25,2.25);for(const sign of [-1,1]){plot(x=>sign*Math.sqrt(1-x*x),-1,1,grey,true);const a=key==='l5b'?.5:3,b=key==='l5b'?1:2;plot(x=>sign*b*Math.sqrt(Math.max(0,1-(x/a)**2)),-a,a)}
  cap=key==='l5b'?'绿色椭圆 4x²+y²=1 的水平半轴只有单位圆的一半，竖直半轴保持 1。':'虚线单位圆经横向反射、放大三倍和纵向放大两倍后成为椭圆。';break;
 case 'l7a':
  axis(-.5,4,-.35,1.68);rect(0,0,1,1,'#efc0a4');poly([[0,0],[1,0],[2,1],[1,1]],'#89c4ab99',green);vec(0,1,1,1,red);text(1,1,'向右移一格',0,-16,red);cap='底边固定，顶边平移。横轴上的向量都不动，竖向单位向量变为 (1, 1)。';break;
 default:return ''
 }
 return '<figure class="sketch"><svg aria-hidden="true" viewBox="0 0 500 250">'+shapes+'</svg><figcaption>'+cap+'</figcaption></figure>'
}
