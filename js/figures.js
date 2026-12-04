/* Sơ đồ minh họa (SVG). Các hàm dựng hình dùng esc/fmt trong app.js lúc render. */
/* ===== Sơ đồ minh họa (SVG, màu lấy từ token nên đúng cả giao diện sáng và tối) ===== */
const DEFS=`<defs>${[['m','var(--muted)'],['b','var(--bad)'],['g','var(--good)'],['a','var(--java)']].map(([k,c])=>`<marker id="mk-${k}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" style="fill:${c}"/></marker>`).join('')}</defs>`;
const _t=(x,y,s,c='',a='start')=>`<text x="${x}" y="${y}" class="${c}" text-anchor="${a}">${esc(s)}</text>`;
const B=(x,y,w,h,s,c='dx-box',tc='')=>{const L=String(s).split('\n'),y0=y+h/2-(L.length-1)*7.5+4.5;
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" class="${c}"/>`+(s===''?'':L.map((l,i)=>_t(x+w/2,y0+i*15,l,tc,'middle')).join(''))};
const mk=c=>c.includes('bad')?'b':c.includes('good')?'g':c.includes('acc')?'a':'m';
const A=(x1,y1,x2,y2,c='')=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="dx-line ${c}" marker-end="url(#mk-${mk(c)})"/>`;
const Ln=(x1,y1,x2,y2,c='')=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="dx-line ${c}"/>`;
const P=(d,c='')=>`<path d="${d}" class="dx-line ${c}" marker-end="url(#mk-${mk(c)})"/>`;
const R=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" class="${c}"/>`;
const fig=(h,body,cap)=>`<figure class="fig"><div class="fig-scroll"><svg viewBox="0 0 560 ${h}" role="img" aria-label="${esc(cap.replace(/`/g,''))}">${DEFS}${body}</svg></div><figcaption>${fmt(cap)}</figcaption></figure>`;
const rng=n=>[...Array(n).keys()];

const FIGS={
pool:()=>fig(212,_t(20,24,'Stack','m')+B(20,38,70,32,'a','dx-box','mono')+B(20,88,70,32,'c','dx-box','mono')+B(20,148,70,32,'b','dx-box','mono')
  +R(150,10,395,195,'dx-soft')+_t(162,30,'Heap','m')+R(170,42,190,100,'dx-java dx-dash')+_t(182,62,'String pool','c')
  +B(205,78,120,34,'"java"','dx-box','mono')+B(390,147,140,34,'"java" (new)','dx-box','mono')
  +A(90,54,203,90,'good')+A(90,104,203,100,'good')+A(90,164,388,164,'bad'),
  'a và c cùng trỏ tới một object trong pool nên `a == c` là true. b trỏ tới object khác nên `a == b` là false.'),
intcache:()=>fig(200,_t(20,22,'Biến','m')+['a','b','c','d'].map((v,i)=>B(20,32+i*42,50,28,v,'dx-box','mono')).join('')
  +R(120,22,200,95,'dx-good dx-dash')+_t(132,42,'Cache: -128 … 127','g')+B(170,58,100,34,'127','dx-box','mono')
  +_t(345,108,'Ngoài cache: mỗi lần một object mới','m')+B(380,118,90,28,'128','dx-box','mono')+B(380,160,90,28,'128','dx-box','mono')
  +A(70,46,168,70,'good')+A(70,88,168,82,'good')+A(70,130,378,132,'bad')+A(70,172,378,174,'bad'),
  'a và b dùng chung object 127 trong cache. c và d là hai object 128 khác nhau, nên `c == d` là false.'),
equalsHash:()=>fig(185,B(20,20,140,42,'User(id=7)\nhash = 1834')+B(20,128,140,42,'User(id=7)\nhash = 9921')+_t(90,100,'equals() = true','g','middle')
  +_t(270,132,'Các bucket của HashMap','m')+rng(6).map(i=>B(270+i*46,78,46,34,String(i),'dx-soft','mono')).join('')
  +A(160,41,337,76,'acc')+_t(345,40,'put(u1) → bucket 1','c')+A(160,149,475,114,'bad')+_t(420,172,'get(u2) tìm ở bucket 4 → null','r','middle'),
  'Hai object bằng nhau theo equals nhưng hashCode khác nhau, nên HashMap tìm ở sai bucket.'),
finally:()=>fig(120,B(20,55,140,48,'try\nreturn 1')+B(210,55,140,48,'finally\nreturn 2','dx-java')+B(400,55,140,48,'Người gọi nhận\n2','dx-good')
  +A(160,79,208,79)+A(350,79,398,79)+P('M90 55 C 90 18, 470 18, 470 53','bad dash')+_t(280,14,'giá trị 1 bị ghi đè','r','middle'),
  '`return` trong finally chạy sau cùng và ghi đè kết quả của try.'),
arraylist:()=>fig(200,_t(20,22,'ArrayList: mảng liền nhau','b')+rng(8).map(i=>B(20+i*52,32,52,34,String(i),i===5?'dx-good':'dx-box','mono')).join('')
  +_t(448,54,'get(5): 1 bước','g')+_t(20,118,'LinkedList: các nút nối nhau','b')
  +rng(6).map(i=>B(20+i*88,130,58,34,String(i),i===5?'dx-bad':'dx-box','mono')).join('')+rng(5).map(i=>A(78+i*88,147,106+i*88,147)).join('')
  +_t(20,190,'get(5): phải đi qua 0 → 1 → 2 → 3 → 4 → 5','r'),
  'Truy cập theo chỉ số: ArrayList tính thẳng ra vị trí, LinkedList phải duyệt từng nút.'),
hashmap:()=>fig(250,rng(6).map(i=>B(20,20+i*34,60,34,String(i),'dx-soft','mono')).join('')
  +A(80,71,108,71)+B(110,59,64,24,'K1','dx-box','mono')+A(174,71,198,71)+B(200,59,64,24,'K2','dx-box','mono')+A(264,71,288,71)+B(290,59,64,24,'K3','dx-box','mono')+_t(368,75,'≤ 8 phần tử: linked list','m')
  +A(80,139,119,139)+Ln(130,139,180,117)+Ln(130,139,180,161)+Ln(180,117,226,105)+Ln(180,117,226,129)+Ln(180,161,226,151)+Ln(180,161,226,173)
  +[[130,139],[180,117],[180,161],[226,105],[226,129],[226,151],[226,173]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="9" class="dx-node"/>`).join('')
  +_t(256,135,'> 8 phần tử và capacity ≥ 64:','m')+_t(256,151,'chuyển thành cây đỏ-đen','m')
  +A(80,207,108,207)+B(110,195,64,24,'K9','dx-box','mono')+_t(20,242,'index = hash(key) & (capacity − 1)','mono'),
  'Mỗi key rơi vào một bucket theo hash. Bucket đông thì nối thành danh sách, quá đông thì chuyển thành cây.'),
failfast:()=>fig(170,_t(20,24,'list','m')+[1,2,3,4].map((v,i)=>B(20+i*55,32,55,34,String(v),i===1?'dx-bad':'dx-box','mono')).join('')+Ln(80,36,125,62,'bad')
  +A(102,100,102,70,'acc')+_t(102,116,'iterator','c','middle')+_t(20,148,'list.remove(2) làm modCount tăng lên 5','m')
  +B(300,14,170,30,'modCount = 5','dx-box','mono')+B(300,56,240,30,'expectedModCount = 4','dx-box','mono')
  +A(420,86,420,108,'bad')+B(300,110,240,42,'next() →\nConcurrentModificationException','dx-bad'),
  'Iterator nhớ số lần sửa lúc bắt đầu. Danh sách bị sửa sau lưng nó thì lần `next()` kế tiếp báo lỗi ngay.'),
race:()=>{const rows=[['đọc 5','','5'],['','đọc 5','5'],['cộng, ghi 6','','6'],['','cộng, ghi 6','6 (lẽ ra là 7)']];
  return fig(212,B(20,10,150,30,'Thread 1','dx-soft','b')+B(190,10,150,30,'Thread 2','dx-soft','b')+B(360,10,180,30,'count trong bộ nhớ','dx-soft','b')
  +rows.map((r,i)=>[20,190,360].map((x,j)=>r[j]?B(x,52+i*36,j===2?180:150,28,r[j],i===3&&j===2?'dx-bad':'dx-box'):'').join('')).join('')
  +_t(20,206,'Hai lần tăng nhưng giá trị chỉ tăng 1.','r'),
  'Thời gian chạy từ trên xuống. `count++` gồm đọc, cộng, ghi; hai thread xen kẽ nhau làm mất một lần tăng.')},
chm:()=>fig(205,_t(20,22,'Hashtable: một khóa cho cả bảng','b')+R(20,34,235,80,'dx-bad dx-dash')+rng(4).map(i=>B(34+i*54,58,46,34,'bin','dx-box','m')).join('')
  +B(30,140,64,28,'T1 ghi','dx-good')+B(104,140,64,28,'T2 chờ','dx-bad')+B(178,140,64,28,'T3 chờ','dx-bad')+A(62,140,62,116,'good')+_t(20,196,'Mỗi lúc chỉ một thread','r')
  +_t(300,22,'ConcurrentHashMap: khóa từng bin','b')+rng(4).map(i=>R(300+i*62,50,52,42,'dx-box')+_t(326+i*62,68,'bin','m','middle')+_t(326+i*62,84,'khóa','c','middle')).join('')
  +[0,1,3].map((b,k)=>B(300+b*62,140,52,28,'T'+(k+1),'dx-good')+A(326+b*62,140,326+b*62,94,'good')).join('')+_t(300,196,'Ghi vào bin khác nhau: song song','g'),
  'Hashtable khóa toàn bộ bảng; ConcurrentHashMap chỉ khóa đúng bin đang ghi.'),
threadpool:()=>fig(175,_t(20,24,'Hàng đợi không giới hạn','r')+R(20,36,310,44,'dx-bad dx-dash')+rng(9).map(i=>`<rect x="${32+i*28}" y="48" width="20" height="20" rx="3" class="dx-box"/>`).join('')+_t(300,63,'…','b','middle')
  +A(330,58,368,58)+R(370,20,170,110,'dx-good')+_t(384,40,'Pool: 10 thread','b')+rng(3).map(i=>B(384,52+i*24,142,20,'thread đang bận','dx-box','m')).join('')
  +_t(20,162,'Task đến nhanh hơn tốc độ xử lý → hàng đợi phình to → OutOfMemoryError','r'),
  '`newFixedThreadPool` giới hạn số thread nhưng không giới hạn hàng đợi.'),
stream:()=>fig(135,B(10,30,140,40,'Stream.of(a, b, c)','dx-box','mono')+A(150,50,176,50)+B(178,30,80,40,'peek','dx-box','mono')+A(258,50,284,50)+B(286,30,80,40,'map','dx-box','mono')
  +A(366,50,392,50,'dash')+B(394,30,156,40,'thao tác kết thúc\n(toList, forEach…)','dx-bad dx-dash')
  +_t(10,100,'Chưa có thao tác kết thúc: dây chuyền đứng yên, không in gì.','r')+_t(10,124,'Thêm .toList(): từng phần tử chạy qua, a → A, b → B, c → C.','g'),
  'Thao tác trung gian chỉ là bản kế hoạch; thao tác kết thúc mới khởi động dây chuyền.'),
jvm:()=>fig(225,R(10,10,385,205,'dx-soft')+_t(22,30,'Bộ nhớ JVM','m')+R(24,42,236,160,'dx-java')+_t(36,62,'Heap: object, dùng chung','c')
  +B(36,74,100,40,'Eden')+B(146,74,100,40,'Survivor')+A(86,114,86,138)+B(36,140,210,50,'Old gen\n(object sống lâu)')
  +rng(3).map(i=>B(274,42+i*55,108,45,'Stack T'+(i+1)+'\nbiến cục bộ')).join('')
  +B(410,42,140,70,'Metaspace\nthông tin class','dx-sp')+_t(410,132,'native memory,','m')+_t(410,148,'nằm ngoài heap','m'),
  'Object nằm trên heap, mỗi thread có stack riêng, còn metadata của class nằm ở Metaspace.'),
leak:()=>fig(180,B(20,70,150,44,'static Map cache\n(GC root)','dx-java')+rng(4).map(i=>B(220,16+i*40,120,30,'entry '+(i+1))+A(170,92,218,31+i*40)).join('')
  +_t(360,40,'Vẫn còn tham chiếu','r')+_t(360,58,'→ GC không thu hồi','r')+_t(360,76,'→ heap đầy dần','r')+B(360,120,180,44,'object không ai trỏ tới\n→ GC thu hồi','dx-good'),
  'GC chỉ dọn object không còn đường tham chiếu từ GC root. Cache tĩnh không bao giờ xóa sẽ giữ mọi thứ mãi mãi.'),
dispatch:()=>fig(160,_t(20,26,'Animal a = new Dog();','mono')
  +B(20,50,120,36,'a.sound()','dx-box','mono')+A(140,68,328,68,'good')+_t(234,60,'override: theo object thật','m','middle')+B(330,50,200,36,'Dog.sound() → "Gâu"','dx-good','mono')
  +B(20,110,120,36,'a.kind()','dx-box','mono')+A(140,128,328,128,'acc')+_t(234,120,'static: theo kiểu khai báo','m','middle')+B(330,110,200,36,'Animal.kind()','dx-java','mono'),
  'Method thường được chọn theo object thật lúc chạy; static method và overload được chọn theo kiểu khai báo lúc biên dịch.'),
final:()=>fig(150,_t(75,45,'final','c','middle')+B(20,55,110,36,'names','dx-box','mono')+A(130,68,258,42,'good')+B(260,20,170,40,'ArrayList ["An"]','dx-box','mono')+_t(440,45,'add(): được','g')
  +A(130,80,258,114,'bad dash')+B(260,95,170,40,'new ArrayList<>()','dx-soft dx-dash','mono')+_t(440,120,'gán lại: lỗi','r'),
  '`final` khóa mũi tên (tham chiếu), không khóa nội dung của object.'),
exhier:()=>fig(215,B(200,10,160,32,'Throwable','dx-soft','b')+A(280,42,140,78)+A(280,42,420,78)
  +B(40,80,180,44,'Error\n(không nên catch)')+B(330,80,190,44,'Exception\n(checked)','dx-java')+A(425,124,425,158)+B(330,160,190,44,'RuntimeException\n(unchecked)','dx-sp')
  +_t(40,158,'Checked, bắt buộc xử lý:','c')+_t(40,176,'IOException, SQLException','m')+_t(40,198,'Unchecked: NullPointerException…','s'),
  'Lớp con của Exception là checked, trừ nhánh RuntimeException.'),
locks:()=>fig(135,B(10,20,250,36,'synchronized void a()','dx-box','mono')+A(260,38,318,38,'acc')+B(320,20,220,36,'khóa: this (từng object)','dx-java')
  +B(10,84,250,36,'static synchronized void b()','dx-box','mono')+A(260,102,318,102,'acc')+B(320,84,220,36,'khóa: Counter.class','dx-sp'),
  'Hai loại synchronized dùng hai khóa khác nhau nên không chặn nhau.'),
optional:()=>fig(118,B(10,14,200,36,'Optional.of(null)','dx-box','mono')+A(210,32,268,32,'bad')+B(270,14,270,36,'NullPointerException ngay','dx-bad')
  +B(10,70,200,36,'Optional.ofNullable(null)','dx-box','mono')+A(210,88,268,88,'good')+B(270,70,270,36,'Optional.empty()','dx-good','mono'),
  'Giá trị có thể null thì dùng `ofNullable`.'),
vthread:()=>fig(180,_t(20,20,'Rất nhiều virtual thread','b')+rng(11).map(i=>B(20+i*48,30,40,26,'VT',[0,5,10].includes(i)?'dx-sp':'dx-soft dx-dash','m')).join('')
  +A(40,56,123,118,'good')+A(280,56,280,118,'good')+A(520,56,437,118,'good')+[60,215,370].map((x,i)=>B(x,120,130,34,'Carrier '+(i+1))).join('')
  +_t(20,176,'Chỉ vài platform thread (carrier) chạy thật','m'),
  'Virtual thread đang chờ I/O (nét đứt) nhả carrier để thread khác chạy.'),
bootcombo:()=>fig(140,B(170,10,220,36,'@SpringBootApplication','dx-java','mono')+[['@SpringBootConfiguration','khai báo cấu hình'],['@EnableAutoConfiguration','tự cấu hình'],['@ComponentScan','quét bean']].map(([a,b],i)=>B(4+i*186,84,180,48,a+'\n'+b)+A(280,46,94+i*186,82)).join(''),
  'Một annotation gộp ba annotation.'),
autoconfig:()=>fig(170,B(10,20,200,48,'Có ObjectMapper\ntrên classpath?')+A(210,44,268,44)+_t(239,36,'có','m','middle')+B(270,20,270,48,'Bạn đã tự khai báo bean\nObjectMapper chưa?')
  +A(360,68,242,116)+_t(288,88,'rồi','m','end')+A(450,68,450,116)+_t(462,98,'chưa','m')+B(150,118,180,40,'Dùng bean của bạn','dx-good')+B(360,118,180,40,'Boot tạo bean mặc định','dx-sp'),
  'Auto-config kiểm tra điều kiện trước khi tạo bean.'),
precedence:()=>fig(205,A(30,184,30,18,'acc')+_t(20,200,'ưu tiên cao hơn ở trên','m')
  +[['--server.port=7070','tham số dòng lệnh','dx-good'],['SERVER_PORT=9090','biến môi trường','dx-box'],['application-prod.yml','file theo profile','dx-box'],['application.yml: 8080','file mặc định','dx-soft']]
   .map(([c,l,k],i)=>R(60,16+i*44,480,36,k)+_t(76,39+i*44,c,'mono')+_t(524,39+i*44,l,'m','end')).join(''),
  'Cùng một thuộc tính: nguồn ở trên ghi đè nguồn ở dưới.'),
singleton:()=>fig(150,rng(3).map(i=>B(20,10+i*44,120,32,'Request '+(i+1))+A(140,26+i*44,318,75)).join('')+B(320,52,220,46,'OrderService\n1 instance duy nhất','dx-sp')
  +_t(280,135,'Đừng giữ state theo request trong field','r'),
  'Mọi request dùng chung một instance của bean singleton.'),
ambiguity:()=>fig(165,B(10,55,150,48,'OrderService\ncần PaymentGateway')+R(210,16,340,140,'dx-soft')+_t(222,36,'ApplicationContext','m')
  +B(228,56,145,36,'StripeGateway')+B(390,56,145,36,'MomoGateway')+_t(380,146,'cả hai đều là PaymentGateway','m','middle')
  +A(160,72,226,72,'bad dash')+P('M160 90 C 260 140, 380 120, 460 94','bad dash'),
  'Spring không biết chọn bean nào nên báo `NoUniqueBeanDefinitionException`. Dùng `@Primary` hoặc `@Qualifier` để chỉ rõ.'),
lifecycle:()=>fig(110,['constructor','inject\ndependency','@PostConstruct','tạo proxy\n(AOP)','sẵn sàng'].map((s,i)=>B(6+i*111,30,100,48,s,i===2?'dx-java':i===4?'dx-good':'dx-box','sm')).join('')+rng(4).map(i=>A(106+i*111,54,116+i*111,54)).join(''),
  'Thứ tự rút gọn khi Spring tạo một bean.'),
circular:()=>fig(130,B(60,40,140,44,'Bean A')+B(360,40,140,44,'Bean B')+P('M200 52 C 260 20, 300 20, 358 52','bad')+P('M360 74 C 300 106, 260 106, 202 74','bad')
  +_t(280,14,'A cần B để khởi tạo','r','middle')+_t(280,124,'B cần A để khởi tạo','r','middle'),
  'Không bean nào tạo được trước, nên ứng dụng không khởi động.'),
proxy:()=>fig(205,B(10,70,100,40,'Controller')+A(110,90,148,90)+B(150,50,120,80,'Proxy\nmở / đóng\ntransaction','dx-sp')
  +R(310,16,240,160,'dx-soft')+A(270,90,328,72)+_t(322,36,'OrderService (bean gốc)','m')+B(330,52,200,36,'placeOrder()','dx-box','mono')+B(330,120,200,42,'saveOrder()\n@Transactional','dx-bad','mono')
  +A(430,88,430,118,'bad dash')+_t(438,108,'this.saveOrder()','r')+_t(10,198,'Lời gọi nội bộ không đi qua proxy, nên không có transaction.','r'),
  'Chỉ lời gọi đi qua proxy mới được áp dụng @Transactional, @Async, @Cacheable.'),
propagation:()=>fig(205,B(40,26,480,34,'Tx A (REQUIRED): rollback toàn bộ','dx-bad')+B(180,92,170,34,'Tx B (REQUIRES_NEW)','dx-good')
  +Ln(180,60,180,158,'dash')+Ln(350,60,350,158,'dash')+Ln(520,60,520,158,'bad dash')+A(30,160,545,160)
  +_t(180,178,'A gọi B','m','middle')+_t(350,178,'B commit','g','middle')+_t(505,178,'A lỗi','r','middle')+_t(545,198,'thời gian','m','end'),
  'Tx B đã commit độc lập nên giữ nguyên, dù sau đó Tx A rollback.'),
nplus1:()=>fig(155,_t(20,24,'Không fetch: 1 + 100 query','r')+B(20,60,80,60,'App')+B(210,60,80,60,'DB','dx-soft')+rng(6).map(i=>A(100,66+i*9,208,66+i*9,'bad')).join('')+_t(155,142,'mỗi Order thêm 1 query','m','middle')
  +_t(340,24,'JOIN FETCH: 1 query','g')+B(340,60,80,60,'App')+B(470,60,80,60,'DB','dx-soft')+A(420,90,468,90,'good')+_t(445,142,'1 câu SELECT có JOIN','m','middle'),
  'N+1: mỗi lần truy cập quan hệ LAZY trong vòng lặp lại gọi DB thêm một lần.'),
lazyinit:()=>fig(160,B(30,40,280,40,'Transaction / session đang mở','dx-good')+_t(170,104,'truy cập LAZY: OK','g','middle')
  +Ln(310,30,310,130,'dash')+_t(310,148,'session đóng','m','middle')+B(360,40,180,40,'order.getItems()','dx-bad','mono')+_t(450,104,'LazyInitializationException','r','middle')+A(20,130,545,130),
  'Quan hệ LAZY chỉ nạp được khi session còn mở.'),
connpool:()=>fig(165,rng(3).map(i=>B(10,16+i*42,140,32,'Request '+(i+1))+A(150,32+i*42,322,52)).join('')
  +_t(330,20,'HikariCP: 10 connection','b')+rng(10).map(i=>B(330+(i%5)*42,32+Math.floor(i/5)*40,34,30,'',i<7?'dx-java':'dx-good')).join('')
  +_t(330,128,'đang mượn','c')+_t(420,128,'rảnh','g')+_t(10,158,'Mượn connection, dùng xong trả lại. Giữ lâu thì request sau phải chờ.','m'),
  'Pool tái sử dụng một số connection cố định thay vì mở mới cho mỗi request.'),
mvc:()=>fig(160,['Client','Filter chain','Dispatcher\nServlet','Controller','Jackson\n→ JSON'].map((s,i)=>B(6+i*111,20,100,48,s,i===1?'dx-java':i===3?'dx-sp':'dx-box')).join('')+rng(4).map(i=>A(106+i*111,44,116+i*111,44)).join('')
  +_t(167,88,'Security, CORS','m','middle')+_t(278,88,'tìm handler','m','middle')+A(389,68,389,108,'bad dash')+B(290,110,200,40,'@RestControllerAdvice\nxử lý exception','dx-bad'),
  'Đường đi của một HTTP request trong Spring MVC.'),
secchain:()=>fig(115,['Request','CORS','Xác thực\n(JWT)','Phân quyền','Controller'].map((s,i)=>B(6+i*111,20,100,48,s,i===4?'dx-sp':i>0?'dx-java':'dx-box')).join('')+rng(4).map(i=>A(106+i*111,44,116+i*111,44)).join('')
  +_t(6,100,'Người dùng đã xác thực được lưu trong SecurityContextHolder','m'),
  'Spring Security là chuỗi filter chạy trước controller.'),
pyramid:()=>fig(165,B(170,14,220,40,'@SpringBootTest\nít, chậm, đầy đủ','dx-java')+B(100,62,360,40,'@WebMvcTest, @DataJpaTest\nmột tầng, mock phần còn lại','dx-sp')+B(30,110,500,44,'Unit test (JUnit + Mockito)\nnhiều, nhanh, không cần Spring','dx-good'),
  'Càng lên cao test càng chậm, nên viết ít hơn.'),
probes:()=>fig(165,B(10,60,120,44,'Kubernetes','dx-soft')+A(130,72,198,40)+A(130,92,198,124)+B(200,20,170,40,'/health/liveness','dx-box','mono')+B(200,104,170,40,'/health/readiness','dx-box','mono')
  +A(370,40,398,40,'bad')+A(370,124,398,124,'bad')+B(400,20,150,40,'lỗi → restart pod','dx-bad')+B(400,104,150,40,'lỗi → ngừng gửi\ntraffic','dx-bad'),
  'Kubernetes gọi hai endpoint để quyết định khởi động lại hay tạm ngừng gửi traffic.')
};
const SECFIG={'j-string#pool':'pool','j-string#wrapper':'intcache','j-oop#equals':'equalsHash','j-oop#overload':'dispatch','j-oop#final':'final','j-exception#finally':'finally','j-exception#hierarchy':'exhier',
'j-collections#overview':'arraylist','j-collections#hashmap':'hashmap','j-collections#failfast':'failfast','j-concurrency#jmm':'race','j-concurrency#locks':'locks','j-concurrency#concurrent':'chm','j-concurrency#executor':'threadpool',
'j-stream#lazy':'stream','j-stream#optional':'optional','j-jvm#areas':'jvm','j-jvm#leak':'leak','j-modern#vthread':'vthread',
's-core#boot':'bootcombo','s-core#autoconfig':'autoconfig','s-config#order':'precedence','s-bean#scope':'singleton','s-bean#ambiguity':'ambiguity','s-bean#lifecycle':'lifecycle','s-bean#circular':'circular',
's-proxy#proxy':'proxy','s-proxy#propagation':'propagation','s-jpa#nplus1':'nplus1','s-jpa#lazyinit':'lazyinit','s-jpa#pool':'connpool','s-web#flow':'mvc','s-security#chain':'secchain','s-test#slices':'pyramid','s-ops#actuator':'probes'};
Object.assign(FIGS,{
passby:()=>fig(175,_t(20,22,'main','m')+B(20,32,120,32,'s','dx-box','mono')+_t(20,104,'change(sb)','m')+B(20,114,120,32,'sb (bản sao)','dx-box','mono')
  +B(320,30,200,40,'"Hello World"','dx-good','mono')+B(320,120,200,40,'"Bye"','dx-soft dx-dash','mono')
  +A(140,48,318,50,'good')+A(140,124,318,60,'dash')+_t(252,112,'lúc đầu: cùng object','m')+A(140,136,318,140,'acc')+_t(230,166,'sau khi gán: sb = new …','c','middle'),
  'Tham số là bản sao của tham chiếu: sửa object thì bên ngoài thấy, gán sang object mới thì không.'),
pecs:()=>fig(150,B(10,40,170,50,'src\nList<? extends T>','dx-sp','mono')+A(180,65,238,65,'good')+_t(209,55,'đọc','g','middle')+B(240,40,80,50,'T','dx-box','mono')
  +A(320,65,378,65,'acc')+_t(349,55,'ghi','c','middle')+B(380,40,170,50,'dest\nList<? super T>','dx-java','mono')
  +_t(95,122,'Producer → extends','s','middle')+_t(465,122,'Consumer → super','c','middle'),
  'PECS: nguồn đọc ra dùng `extends`, nơi ghi vào dùng `super`.'),
deadlock:()=>fig(170,B(20,62,120,44,'Thread 1')+B(420,62,120,44,'Thread 2')+B(220,10,120,36,'khóa a','dx-java')+B(220,124,120,36,'khóa b','dx-sp')
  +A(140,72,218,32,'good')+_t(150,40,'đang giữ','g')+A(140,96,218,138,'bad dash')+_t(150,148,'chờ','r')
  +A(420,96,342,138,'good')+_t(410,148,'đang giữ','g','end')+A(420,72,342,32,'bad dash')+_t(410,40,'chờ','r','end'),
  'Mỗi thread giữ một khóa và chờ khóa còn lại: cả hai đứng yên mãi.'),
breaker:()=>fig(172,B(20,60,130,44,'CLOSED\nbình thường','dx-good')+B(215,60,130,44,'OPEN\ntrả lỗi ngay','dx-bad')+B(410,60,130,44,'HALF_OPEN\nthử vài request','dx-java')
  +A(150,82,213,82,'bad')+_t(182,44,'lỗi vượt ngưỡng','r','middle')+A(345,82,408,82)+_t(377,44,'hết thời gian chờ','m','middle')
  +P('M475 104 C 475 155, 85 155, 85 106','good')+_t(280,166,'thử thành công → đóng lại','g','middle'),
  'Circuit breaker: lỗi nhiều thì ngắt, chờ một lúc rồi thử lại. Thử thất bại thì quay về OPEN.'),
saga:()=>fig(165,B(10,30,120,40,'Tạo đơn','dx-good')+A(130,50,158,50)+B(160,30,120,40,'Trừ kho','dx-good')+A(280,50,308,50)+B(310,30,120,40,'Trừ tiền','dx-bad')+_t(440,55,'thất bại','r')
  +P('M370 70 C 370 130, 320 130, 282 130','acc')+B(160,110,120,40,'Hoàn kho','dx-java')+A(160,130,132,130,'acc')+B(10,110,120,40,'Hủy đơn','dx-java'),
  'Bước sau thất bại thì chạy các hành động bù trừ theo thứ tự ngược lại.'),
optlock:()=>fig(160,B(10,20,130,40,'Request 1\nđọc version 3')+A(140,40,178,40)+B(180,20,230,40,'UPDATE … WHERE version = 3','dx-box','mono')+A(410,40,428,40,'good')+B(430,20,120,40,'OK → version 4','dx-good')
  +B(10,100,130,40,'Request 2\nđọc version 3')+A(140,120,178,120)+B(180,100,230,40,'UPDATE … WHERE version = 3','dx-box','mono')+A(410,120,428,120,'bad')+B(430,100,120,40,'0 dòng →\nOptimisticLock…','dx-bad'),
  'Request ghi sau thấy version đã đổi nên không cập nhật được, phải đọc lại và thử lại.')
});
Object.assign(SECFIG,{'j-oop#passbyvalue':'passby','j-generics#wildcard':'pecs','j-concurrency#deadlock':'deadlock','s-micro#resilience':'breaker','s-micro#saga':'saga','s-jpa#locking':'optlock'});
const figFor=(l,s)=>{const k=SECFIG[l+'#'+s];return k?FIGS[k]():''};
const BULB='<svg viewBox="0 0 24 24"><path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/></svg>';
const analogy=txt=>txt?`<div class="analogy"><span class="ic">${BULB}</span><div><div class="label eyebrow">Hình dung đời thường</div><p>${fmt(txt)}</p></div></div>`:'';
/* Ví dụ đời thường cho một mục bài học: lấy từ câu hỏi đầu tiên thuộc mục đó */
const secVD=(l,s)=>{const q=Q.find(q=>q.les===l&&q.sec===s);return q?VD[q.id]:''};
