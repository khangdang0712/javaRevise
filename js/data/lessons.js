/* Bài học, mục kiến thức và cách phân nhóm.
   Cần nạp sau questions.js. */
/* ===== Bài học =====
   Mỗi mục (sec) gồm các khối b: chuỗi = đoạn văn, {ul}, {code}, {warn} = bẫy hay gặp */
const LESSONS = [
{id:'j-oop',t:'java',title:'Lập trình hướng đối tượng',intro:'Bốn tính chất OOP, cách Java chọn method để gọi, và hợp đồng giữa equals với hashCode.',secs:[
 {id:'pillars',h:'Bốn tính chất OOP',b:[{ul:['**Đóng gói**: field để `private`, chỉ thay đổi state qua method có kiểm tra hợp lệ.','**Kế thừa**: lớp con dùng lại và mở rộng lớp cha bằng `extends`. Java chỉ cho kế thừa một class.','**Đa hình**: biến kiểu cha hoặc interface trỏ tới nhiều kiểu con; method thực tế được chọn lúc runtime.','**Trừu tượng**: chỉ lộ "làm gì" qua interface hoặc abstract class, giấu "làm thế nào".','Thực tế: ưu tiên composition hơn inheritance, lập trình theo interface.']}]},
 {id:'overload',h:'Overloading, overriding và static hiding',b:[
  {ul:['**Overloading**: cùng tên, khác danh sách tham số. Compiler chọn method **lúc biên dịch** theo **kiểu khai báo** của đối số, ưu tiên overload **cụ thể nhất**.','**Overriding**: lớp con định nghĩa lại method instance của lớp cha với cùng chữ ký. JVM chọn method theo **kiểu thực tế** của object lúc runtime.','**Static method không override được**: lớp con khai báo static method trùng tên chỉ "che" (hide) method cha. Lời gọi phụ thuộc kiểu khai báo của biến.','Thêm `@Override` để compiler báo lỗi khi bạn tưởng đang override nhưng thực ra không.']},
  {code:`class Animal { String sound() { return "..."; } static String kind() { return "Animal"; } }
class Dog extends Animal { String sound() { return "Gâu"; } static String kind() { return "Dog"; } }

Animal a = new Dog();
a.sound();   // "Gâu"    -> override: chọn theo object thật
a.kind();    // "Animal" -> static: chọn theo kiểu khai báo`},
  {warn:['Gọi `f(null)` khi có `f(Object)` và `f(String)`: chọn `f(String)` vì cụ thể hơn. Có thêm `f(Integer)` thì lỗi biên dịch do mơ hồ.','Field và private method không có đa hình.']}]},
 {id:'equals',h:'equals() và hashCode()',b:[
  '`==` so sánh tham chiếu: hai biến có trỏ cùng một object không. `equals()` so sánh nội dung theo cách class định nghĩa.',
  {ul:['Hợp đồng: nếu `a.equals(b)` thì `a.hashCode() == b.hashCode()`. Chiều ngược lại không bắt buộc.','HashMap/HashSet dùng `hashCode()` để chọn bucket, rồi dùng `equals()` để so trong bucket. Thiếu một trong hai là tìm sai.','Override cả hai cùng lúc, trên cùng tập field. Dùng `Objects.equals`, `Objects.hash`, hoặc dùng `record` để được sinh sẵn.']},
  {warn:['Override `equals` mà quên `hashCode`: `set.contains(x)` trả về false dù trong set có object bằng x.','Dùng object mutable làm key rồi sửa field tham gia hashCode: key "biến mất" khỏi map.']}]},
 {id:'final',h:'final và tính bất biến',b:[{ul:['Biến `final`: không gán lại được. Với biến tham chiếu, object bên trong vẫn sửa được.','Method `final`: lớp con không override được. Class `final`: không kế thừa được (ví dụ `String`).','Collection không sửa được: `List.of(...)`, `List.copyOf(...)` hoặc `Collections.unmodifiableList(...)`.','Class bất biến: class final, field `private final`, không setter, copy phòng thủ với field mutable.']}]},
 {id:'interface',h:'Interface và abstract class',b:[{ul:['Một class chỉ `extends` một class, nhưng `implements` nhiều interface.','Abstract class có constructor, field instance, state. Interface chỉ có hằng số và method (abstract, `default`, `static`, `private`).','`default` method (Java 8) cho phép thêm method mới vào interface cũ mà không làm hỏng các class đã implement. Ví dụ `Iterable.forEach`, `Collection.stream`.','Hai interface có default method trùng chữ ký: class phải override, có thể gọi `A.super.method()`.','Interface mô tả **khả năng**; abstract class chia sẻ **code chung** cho cùng một họ class.']}]}
]},
{id:'j-string',t:'java',title:'String và Wrapper',intro:'Vì sao so sánh chuỗi bằng == hay sai, String pool, StringBuilder và bộ nhớ đệm của Integer.',secs:[
 {id:'pool',h:'String pool, == và equals',b:[
  {ul:['Literal như `"java"` nằm trong **String pool**; các literal giống nhau dùng chung một object.','`new String("java")` luôn tạo object mới trên heap, nên `==` với literal là false.','`intern()` trả về bản trong pool (thêm vào nếu chưa có).','Hằng số nối lúc biên dịch (`"ja" + "va"`) cũng nằm trong pool; nối với biến thì tạo object mới lúc runtime.']},
  {code:`String a = "java";
String b = new String("java");
a == b;            // false: hai object khác nhau
a.equals(b);       // true: cùng nội dung
a == b.intern();   // true: intern() trả về bản trong pool`},
  {warn:['Luôn so sánh nội dung chuỗi bằng `equals()`, hoặc `"hằng".equals(x)` để tránh NPE.']}]},
 {id:'immutable',h:'Tính bất biến và StringBuilder',b:[{ul:['String không đổi được sau khi tạo. Các method "sửa" như `concat`, `replace`, `toUpperCase` đều trả về object mới.','Lợi ích: chia sẻ an toàn trong pool, thread-safe, cache được hashCode, an toàn khi làm key và tham số bảo mật.','Nối chuỗi trong vòng lặp: dùng `StringBuilder` (không đồng bộ, nhanh). `StringBuffer` là bản synchronized, hiếm khi cần.','Nối vài chuỗi trên một dòng bằng `+` vẫn ổn, compiler tự tối ưu.']}]},
 {id:'wrapper',h:'Autoboxing và Integer cache',b:[
  {ul:['Autoboxing: `int` → `Integer` tự động qua `Integer.valueOf()`. Unboxing: gọi `intValue()`.','`Integer.valueOf()` cache sẵn giá trị **-128 đến 127**. Trong khoảng này `==` tình cờ đúng; ngoài khoảng là object mới.','Tương tự với `Long`, `Short`, `Byte`, `Character` (0–127), `Boolean`.']},
  {code:`Integer a = 127, b = 127;   a == b        // true  (cùng object trong cache)
Integer c = 128, d = 128;   c == d        // false (hai object khác nhau)
                            c.equals(d)   // true`},
  {warn:['So sánh wrapper bằng `==` là bug tiềm ẩn: test với số nhỏ thì đúng, lên production gặp số lớn thì sai.','Unboxing một `Integer` null (ví dụ `int x = map.get(k)`) ném NullPointerException.']}]}
]},
{id:'j-exception',t:'java',title:'Exception',intro:'Phân cấp exception, checked và unchecked, thứ tự chạy của try / catch / finally.',secs:[
 {id:'hierarchy',h:'Phân cấp và checked / unchecked',b:[
  {code:`Throwable
 ├── Error                    OutOfMemoryError, StackOverflowError (không nên catch)
 └── Exception                checked: IOException, SQLException...
      └── RuntimeException    unchecked: NullPointerException,
                              IllegalArgumentException, ArithmeticException...`},
  {ul:['**Checked**: lớp con của `Exception` nhưng không thuộc `RuntimeException`. Compiler bắt buộc `catch` hoặc khai báo `throws`.','**Unchecked**: `RuntimeException` và `Error`. Thường là lỗi lập trình hoặc lỗi không phục hồi được.','Spring và nhiều framework hiện đại ưa dùng unchecked để code gọn hơn.']}]},
 {id:'finally',h:'try / catch / finally',b:[
  {ul:['`finally` luôn chạy, dù try kết thúc bình thường, có `return` hay ném exception. Ngoại lệ: `System.exit()` hoặc JVM bị kill.','Nếu `finally` có `return`, nó **ghi đè** giá trị return của try và **nuốt** exception đang ném ra.','Giá trị return của try được tính trước khi finally chạy: sửa biến primitive trong finally không đổi được kết quả đã tính.','Tài nguyên (`InputStream`, `Connection`) dùng **try-with-resources** để tự gọi `close()`.']},
  {code:`try (var in = Files.newInputStream(path)) {
    return in.readAllBytes();
}   // in.close() được gọi tự động, kể cả khi có exception`},
  {warn:['Không đặt `return` hoặc `throw` trong finally.']}]},
 {id:'practice',h:'Thói quen xử lý exception tốt',b:[{ul:['Không catch rồi để trống. Hoặc xử lý thật, hoặc ném tiếp.','Khi bọc exception, giữ nguyên nguyên nhân: `throw new OrderException("...", e)`.','Log một lần ở tầng phù hợp, tránh log trùng ở mọi tầng.','Catch loại cụ thể, tránh `catch (Exception e)` tràn lan.']}]}
]},
{id:'j-collections',t:'java',title:'Collections Framework',intro:'Chọn đúng cấu trúc dữ liệu, cách HashMap hoạt động, iterator fail-fast và sắp xếp.',secs:[
 {id:'overview',h:'List, Set, Map và độ phức tạp',b:[
  {code:`                   get(i)   add cuối   contains   ghi chú
ArrayList          O(1)     O(1)*      O(n)       mảng động, nên dùng mặc định
LinkedList         O(n)     O(1)       O(n)       hiếm khi nhanh hơn ArrayList
HashSet / HashMap  –        O(1)       O(1)       không giữ thứ tự
LinkedHashMap      –        O(1)       O(1)       giữ thứ tự chèn
TreeSet / TreeMap  –        O(log n)   O(log n)   sắp xếp theo key
ArrayDeque         –        O(1)       O(n)       stack/queue, thay cho Stack
* trung bình; thỉnh thoảng phải resize mảng`},
  {ul:['ArrayList nhanh hơn LinkedList trong hầu hết trường hợp vì dữ liệu nằm liền nhau trong bộ nhớ.','`List.of()`, `Set.of()`, `Map.of()` tạo collection bất biến và không nhận null.']}]},
 {id:'hashmap',h:'HashMap bên trong',b:[{ul:['Bên trong là mảng bucket. Vị trí = `hash(key) & (capacity - 1)`; capacity luôn là lũy thừa của 2.','Nhiều key trùng bucket thì nối thành linked list. Từ Java 8: bucket có **hơn 8** phần tử **và** capacity **từ 64 trở lên** thì chuyển sang cây đỏ-đen (O(log n)). Capacity nhỏ hơn 64 thì resize thay vì chuyển cây.','Khi `size > capacity × loadFactor` (mặc định 16 × 0.75 = 12) thì resize gấp đôi.','Cho phép một key null (luôn ở bucket 0) và nhiều value null.','Không thread-safe.']}]},
 {id:'failfast',h:'Iterator fail-fast',b:[
  {ul:['Iterator của ArrayList, HashMap... ghi nhớ `modCount`. Collection bị sửa cấu trúc từ bên ngoài iterator thì lần `next()` sau ném `ConcurrentModificationException`.','Vòng for-each dùng iterator ngầm, nên `list.remove(x)` bên trong for-each gây lỗi.','Collection đồng thời (`ConcurrentHashMap`, `CopyOnWriteArrayList`) có iterator **weakly consistent**, không ném lỗi này.']},
  {code:`// Sai: list.remove bên trong for-each
for (Integer x : list) if (x == 2) list.remove(x);

// Đúng
list.removeIf(x -> x == 2);

// Hoặc
Iterator<Integer> it = list.iterator();
while (it.hasNext()) if (it.next() == 2) it.remove();`}]},
 {id:'compare',h:'Comparable và Comparator',b:[
  {ul:['`Comparable<T>`: class tự định nghĩa thứ tự tự nhiên qua `compareTo`. Ví dụ `String`, `Integer`, `LocalDate`.','`Comparator<T>`: bộ so sánh tách rời, tạo được nhiều cách sắp xếp mà không sửa class.','`compareTo` trả về số âm, 0 hoặc số dương, và nên nhất quán với `equals`.']},
  {code:`users.sort(Comparator.comparing(User::getAge)
                     .thenComparing(User::getName)
                     .reversed());`}]}
]},
{id:'j-concurrency',t:'java',title:'Đa luồng',intro:'volatile, các loại khóa, collection đồng thời và thread pool.',secs:[
 {id:'jmm',h:'volatile và visibility',b:[{ul:['Mỗi thread có thể đọc giá trị cũ từ cache CPU. `volatile` đảm bảo **visibility**: ghi xong thì thread khác thấy ngay, và chặn sắp xếp lại lệnh quanh nó.','`volatile` **không** đảm bảo atomic. `count++` gồm đọc, cộng, ghi; hai thread có thể cùng đọc một giá trị và mất một lần tăng.','Dùng `volatile` cho cờ đơn giản như `running = false`. Bộ đếm dùng `AtomicInteger` hoặc `LongAdder`.']}]},
 {id:'locks',h:'synchronized, Lock và Atomic',b:[
  {ul:['`synchronized` trên instance method khóa `this`; trên static method khóa object `Class`; block `synchronized(obj)` khóa `obj`.','Khóa của `synchronized` là reentrant: thread đang giữ khóa có thể vào lại.','`ReentrantLock`: có `tryLock(timeout)`, có thể ngắt, có fairness. Luôn `unlock()` trong finally.','`AtomicInteger`, `AtomicReference`: không dùng khóa, dựa trên CAS (compare-and-set).','Đọc nhiều ghi ít: `ReadWriteLock`.']},
  {warn:['Static synchronized và instance synchronized dùng hai khóa khác nhau, nên không loại trừ lẫn nhau.']}]},
 {id:'concurrent',h:'Collection đồng thời',b:[
  {ul:['`ConcurrentHashMap`: khóa theo từng bin (CAS + synchronized trên node đầu), đọc gần như không khóa.','Không cho key hoặc value null: trong môi trường đồng thời, `get()` trả null phải chỉ có một nghĩa là "không có key".','Dùng thao tác atomic thay vì kiểm tra rồi ghi: `computeIfAbsent`, `merge`, `putIfAbsent`.','`Hashtable` và `Collections.synchronizedMap` khóa toàn bộ map nên chậm, ít dùng.','`CopyOnWriteArrayList`: hợp khi đọc rất nhiều, ghi rất ít, như danh sách listener.']},
  {code:`// Sai: hai thread có thể cùng thấy "chưa có" rồi cùng put
if (!map.containsKey(k)) map.put(k, load(k));

// Đúng
map.computeIfAbsent(k, this::load);`}]},
 {id:'executor',h:'ExecutorService và thread pool',b:[
  {ul:['Tạo thread thủ công tốn kém; dùng pool để tái sử dụng.','`newFixedThreadPool(n)`: số thread cố định nhưng **hàng đợi không giới hạn**; task dồn lại có thể gây OOM.','`newCachedThreadPool()`: **số thread không giới hạn**; tải cao có thể tạo hàng nghìn thread.','Production nên tự cấu hình `ThreadPoolExecutor`: core/max size, queue có giới hạn, `RejectedExecutionHandler`, đặt tên thread.','Luôn `shutdown()` pool khi không dùng nữa.']},
  {code:`new ThreadPoolExecutor(
    8, 16, 60, TimeUnit.SECONDS,
    new ArrayBlockingQueue<>(1000),
    new ThreadPoolExecutor.CallerRunsPolicy());`}]}
]},
{id:'j-stream',t:'java',title:'Stream API và Optional',intro:'Thao tác trung gian và thao tác kết thúc, tính lazy, và cách dùng Optional đúng.',secs:[
 {id:'lazy',h:'Stream là lazy',b:[
  {ul:['**Thao tác trung gian** (`filter`, `map`, `peek`, `sorted`, `distinct`) trả về Stream mới và chưa chạy gì.','**Thao tác kết thúc** (`collect`, `toList`, `forEach`, `count`, `reduce`, `findFirst`, `anyMatch`) mới kích hoạt cả pipeline.','Từng phần tử đi qua cả pipeline, nên `findFirst` có thể dừng sớm.','Stream chỉ dùng được một lần; dùng lại ném `IllegalStateException`.']},
  {code:`Stream.of("a", "b", "c")
      .peek(System.out::print)
      .map(String::toUpperCase);     // không in gì: chưa có thao tác kết thúc

Stream.of("a", "b", "c")
      .peek(System.out::print)
      .map(String::toUpperCase)
      .toList();                     // in "abc"`},
  {warn:['`parallelStream()` không tự động nhanh hơn: tốn chi phí chia việc và dùng chung ForkJoinPool. Chỉ dùng khi dữ liệu lớn, tác vụ CPU-bound, và đã đo.']}]},
 {id:'optional',h:'Optional',b:[
  {ul:['`Optional.of(x)`: x bắt buộc khác null; null thì ném NPE ngay.','`Optional.ofNullable(x)`: x có thể null. `Optional.empty()`: rỗng.','Lấy giá trị: `orElse`, `orElseGet` (lazy), `orElseThrow`, `map`, `ifPresent`. Hạn chế dùng `get()`.','Dùng Optional làm **kiểu trả về**; không nên dùng làm field, tham số method hay phần tử collection.']},
  {code:`String city = userRepo.findById(id)
        .map(User::getAddress)
        .map(Address::getCity)
        .orElse("Chưa cập nhật");`}]}
]},
{id:'j-jvm',t:'java',title:'JVM và bộ nhớ',intro:'Các vùng nhớ, garbage collector hoạt động ra sao và nguyên nhân gây memory leak.',secs:[
 {id:'areas',h:'Các vùng nhớ',b:[{ul:['**Heap**: chứa mọi object, dùng chung giữa các thread. Chia young gen (Eden, Survivor) và old gen.','**Stack**: mỗi thread một stack, chứa frame của method, biến cục bộ và tham chiếu. Đệ quy quá sâu gây `StackOverflowError`.','**Metaspace** (từ Java 8, thay PermGen): metadata của class, nằm trong native memory, không thuộc heap.','Tham số hay gặp: `-Xms`, `-Xmx` (heap), `-Xss` (stack), `-XX:MaxMetaspaceSize`.']}]},
 {id:'gc',h:'Garbage Collection',b:[{ul:['Object được thu hồi khi không còn đường tham chiếu nào từ **GC root** (biến trên stack, static field, thread đang chạy).','Generational: object mới vào Eden; sống sót qua vài lần minor GC thì lên old gen. Đa số object chết trẻ.','G1 là mặc định từ Java 9. ZGC và Shenandoah cho độ trễ rất thấp với heap lớn.','`System.gc()` chỉ là gợi ý; JVM có thể bỏ qua.']}]},
 {id:'leak',h:'Memory leak trong Java',b:[
  'Java có GC nhưng vẫn leak khi object không còn dùng mà vẫn bị tham chiếu.',
  {ul:['Static collection dùng làm cache nhưng không bao giờ xóa.','Listener hoặc callback đăng ký mà không hủy.','`ThreadLocal` không `remove()` trong thread pool: giá trị sống cùng thread.','Tài nguyên không đóng (connection, stream).','Điều tra: lấy heap dump (`jcmd <pid> GC.heap_dump file.hprof`) rồi mở bằng Eclipse MAT.']},
  {warn:['Cache nên có giới hạn kích thước và thời gian hết hạn, ví dụ dùng Caffeine.']}]}
]},
{id:'j-modern',t:'java',title:'Java 8 đến Java 21',intro:'Tính năng mới hay được hỏi: record, sealed class, pattern matching và virtual thread.',secs:[
 {id:'timeline',h:'Mốc tính năng theo phiên bản',b:[{code:`Java 8  (LTS)  lambda, Stream, Optional, java.time, default method
Java 9         module, List.of / Map.of, JShell
Java 10        var
Java 11 (LTS)  HttpClient, String.isBlank / strip / lines
Java 14        switch expression
Java 15        text block
Java 16        record, pattern matching cho instanceof
Java 17 (LTS)  sealed class
Java 21 (LTS)  virtual thread, pattern matching cho switch,
               record pattern, sequenced collections`}]},
 {id:'record',h:'Record và sealed class',b:[
  {ul:['`record` là class dữ liệu bất biến: field `private final`, tự sinh constructor, accessor, `equals`, `hashCode`, `toString`.','Record ngầm extends `java.lang.Record`, nên **không extends** được class khác; implements interface thì được.','Compact constructor để validate: `record Money(long amount) { Money { if (amount < 0) throw new IllegalArgumentException(); } }`.','`sealed` giới hạn những class được phép kế thừa; kết hợp với switch để compiler kiểm tra đủ trường hợp.']},
  {code:`sealed interface Shape permits Circle, Square {}
record Circle(double r) implements Shape {}
record Square(double side) implements Shape {}

double area(Shape s) {
    return switch (s) {
        case Circle c -> Math.PI * c.r() * c.r();
        case Square q -> q.side() * q.side();
    };   // không cần default
}`}]},
 {id:'vthread',h:'Virtual thread',b:[
  {ul:['Thread nhẹ do JVM quản lý, chạy trên một số ít carrier thread. Tạo hàng triệu cái vẫn được.','Khi virtual thread block I/O, nó nhả carrier để carrier chạy việc khác.','Hợp với tác vụ **I/O-bound** đồng thời cao (gọi HTTP, DB). Không làm tác vụ CPU-bound nhanh hơn.','Không cần pool virtual thread: mỗi task một thread, `Executors.newVirtualThreadPerTaskExecutor()`.','Spring Boot 3.2+: bật bằng `spring.threads.virtual.enabled=true`.']},
  {warn:['Java 21: block bên trong `synchronized` làm virtual thread bị "pin" vào carrier. Java 24 (JEP 491) đã khắc phục phần lớn.']}]}
]},

{id:'s-core',t:'spring',title:'Spring Boot và auto-configuration',intro:'Spring Boot khởi động thế nào, auto-configuration chọn bean ra sao, và các thay đổi lớn ở Boot 3.',secs:[
 {id:'boot',h:'@SpringBootApplication và starter',b:[{ul:['`@SpringBootApplication` = `@SpringBootConfiguration` (một dạng `@Configuration`) + `@EnableAutoConfiguration` + `@ComponentScan`.','`@ComponentScan` quét package của class main và các package con, nên class main đặt ở package gốc.','**Starter** (`spring-boot-starter-web`, `-data-jpa`...) là gói dependency đã chọn sẵn phiên bản tương thích.','Boot dùng server nhúng (mặc định Tomcat) và đóng gói thành một file jar chạy được.']}]},
 {id:'autoconfig',h:'Auto-configuration hoạt động thế nào',b:[{ul:['Boot đọc danh sách class trong `META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports` (Boot 2.7+ và 3).','Mỗi class auto-config chỉ áp dụng khi điều kiện đúng: `@ConditionalOnClass` (có thư viện trên classpath), `@ConditionalOnProperty`, `@ConditionalOnMissingBean`...','`@ConditionalOnMissingBean` là lý do bean bạn tự khai báo **thắng** bean mặc định: Boot lùi lại khi thấy bạn đã có.','Xem auto-config nào được áp dụng và vì sao: chạy với `--debug` hoặc gọi `/actuator/conditions`.','Tắt một auto-config: `@SpringBootApplication(exclude = DataSourceAutoConfiguration.class)`.']}]},
 {id:'boot3',h:'Spring Boot 3',b:[{ul:['Yêu cầu tối thiểu **Java 17**, dựa trên Spring Framework 6.','Chuyển từ Java EE sang Jakarta EE: `javax.persistence`, `javax.servlet`, `javax.validation` thành `jakarta.*`.','Spring Security 6 bỏ `WebSecurityConfigurerAdapter`.','Hỗ trợ native image (GraalVM), observability qua Micrometer, `ProblemDetail` cho lỗi REST.','Công cụ hỗ trợ migrate: OpenRewrite, `spring-boot-properties-migrator`.']}]}
]},
{id:'s-config',t:'spring',title:'Cấu hình và profile',intro:'Tách cấu hình theo môi trường và thứ tự ưu tiên giữa các nguồn cấu hình.',secs:[
 {id:'profiles',h:'Profile',b:[{ul:['`application.yml` chứa cấu hình chung; `application-dev.yml`, `application-prod.yml` chứa phần riêng của từng môi trường và ghi đè lên cấu hình chung.','Kích hoạt: `spring.profiles.active=prod`, biến môi trường `SPRING_PROFILES_ACTIVE=prod`, hoặc tham số `--spring.profiles.active=prod`.','`@Profile("prod")` trên class hoặc bean: chỉ tạo bean khi profile đó bật.','Không commit mật khẩu thật vào file cấu hình; dùng biến môi trường hoặc secret manager.']}]},
 {id:'order',h:'Thứ tự ưu tiên',b:[
  'Cùng một thuộc tính khai báo ở nhiều nơi thì nguồn ở trên thắng (rút gọn):',
  {code:`1. Tham số dòng lệnh              --server.port=7070
2. Biến môi trường                SERVER_PORT=9090
3. application-{profile}.yml nằm ngoài jar
4. application.yml nằm ngoài jar
5. application-{profile}.yml trong jar
6. application.yml trong jar      server.port: 8080`},
  {ul:['**Relaxed binding**: `SERVER_PORT`, `server.port`, `server-port` đều trỏ tới cùng một thuộc tính.']}]},
 {id:'props',h:'@ConfigurationProperties',b:[
  {ul:['Gom nhóm thuộc tính vào một class hoặc record có kiểu rõ ràng, thay vì rải `@Value` khắp nơi.','Đăng ký bằng `@ConfigurationPropertiesScan` hoặc `@EnableConfigurationProperties`.','Thêm `@Validated` để kiểm tra cấu hình ngay lúc khởi động.']},
  {code:`@ConfigurationProperties(prefix = "payment")
public record PaymentProps(String apiUrl, Duration timeout) {}

# application.yml
payment:
  api-url: https://api.example.com
  timeout: 5s`}]}
]},
{id:'s-bean',t:'spring',title:'IoC, Dependency Injection và Bean',intro:'Container quản lý object thế nào, các cách inject, scope và vòng đời của bean.',secs:[
 {id:'di',h:'IoC và Dependency Injection',b:[
  {ul:['**IoC**: container (ApplicationContext) tạo và nối các object, thay vì code tự `new`.','**DI**: dependency được truyền vào từ bên ngoài. Ba cách: constructor, setter, field.','**Constructor injection** được khuyến nghị: field `final`, dependency bắt buộc phải có, test bằng `new` mà không cần Spring, và dễ thấy khi class có quá nhiều dependency.','Class có đúng một constructor thì không cần ghi `@Autowired`.']},
  {code:`@Service
@RequiredArgsConstructor          // Lombok sinh constructor cho các field final
public class OrderService {
    private final OrderRepository repo;
    private final PaymentGateway gateway;
}`}]},
 {id:'define',h:'Khai báo bean: @Component và @Bean',b:[
  {ul:['`@Component` (và các biến thể `@Service`, `@Repository`, `@Controller`) đặt lên class, được component scan tìm thấy.','`@Bean` đặt lên method trong class `@Configuration`; giá trị trả về là bean. Dùng cho class của thư viện ngoài, hoặc khi cần logic khởi tạo.','`@Repository` còn chuyển exception của tầng dữ liệu sang `DataAccessException`.']},
  {code:`@Configuration
public class HttpConfig {
    @Bean
    RestClient paymentClient(RestClient.Builder builder) {
        return builder.baseUrl("https://pay.example.com").build();
    }
}`}]},
 {id:'scope',h:'Scope',b:[
  {ul:['**singleton** (mặc định): một instance cho cả ApplicationContext, dùng chung bởi mọi thread. Vì vậy **không giữ state thay đổi** trong field.','**prototype**: mỗi lần lấy là một instance mới. Spring không gọi hàm hủy cho prototype.','Trong ứng dụng web có thêm **request**, **session**, **application**.']},
  {warn:['Inject bean prototype vào singleton: chỉ inject một lần nên luôn dùng cùng một instance. Dùng `ObjectProvider<T>` để lấy instance mới mỗi lần.']}]},
 {id:'ambiguity',h:'Nhiều bean cùng kiểu',b:[{ul:['Inject một interface có nhiều implementation mà không chỉ định: lỗi `NoUniqueBeanDefinitionException`, ứng dụng không khởi động.','Cách chọn: `@Primary` (bean mặc định), `@Qualifier("tên")` (chỉ định rõ), hoặc đặt tên tham số trùng tên bean.','Muốn dùng tất cả: inject `List<PaymentGateway>` hoặc `Map<String, PaymentGateway>` (key là tên bean), hợp với strategy pattern.']}]},
 {id:'lifecycle',h:'Vòng đời bean',b:[
  {code:`1. Gọi constructor
2. Inject dependency (setter, field)
3. Aware callback: BeanNameAware, ApplicationContextAware...
4. BeanPostProcessor.postProcessBeforeInitialization
5. @PostConstruct → InitializingBean.afterPropertiesSet → init-method
6. BeanPostProcessor.postProcessAfterInitialization   (proxy AOP được tạo ở đây)
7. Bean sẵn sàng sử dụng
8. Khi đóng context: @PreDestroy → DisposableBean.destroy → destroy-method`},
  {ul:['Trong constructor, các dependency inject qua field hoặc setter chưa có. Logic khởi tạo cần dependency đặt ở `@PostConstruct`, hoặc dùng constructor injection.']}]},
 {id:'circular',h:'Phụ thuộc vòng',b:[{ul:['A cần B, B cần A qua constructor: không thể tạo cái nào trước, Spring báo lỗi circular reference.','Từ Spring Boot 2.6, phụ thuộc vòng bị cấm mặc định, kể cả qua field hoặc setter.','Cách đúng: thiết kế lại, tách phần dùng chung ra bean thứ ba, hoặc dùng event.','Giải pháp tạm: `@Lazy` trên một tham số, hoặc `spring.main.allow-circular-references=true` (không khuyến khích).']}]}
]},
{id:'s-proxy',t:'spring',title:'Proxy, @Transactional và @Async',intro:'@Transactional, @Async và @Cacheable đều chạy qua proxy. Hiểu proxy là tránh được phần lớn các bẫy.',secs:[
 {id:'proxy',h:'Proxy và self-invocation',b:[
  'Khi bean có `@Transactional`, Spring không inject bean gốc mà inject một **proxy** bọc bên ngoài. Proxy mở transaction, gọi bean gốc, rồi commit hoặc rollback.',
  {code:`Controller ──► [Proxy: mở tx] ──► OrderService.placeOrder()
                                         │
                                         └─► this.saveOrder()   gọi thẳng, không qua proxy
                                                                → @Transactional bị bỏ qua`},
  {ul:['Gọi method trong cùng class qua `this` thì **không đi qua proxy**, nên annotation không có tác dụng.','Cách sửa: đặt annotation ở method được gọi từ bên ngoài, tách sang bean khác, hoặc dùng `TransactionTemplate`.','Proxy là JDK dynamic proxy (dựa trên interface) hoặc CGLIB (tạo lớp con). Spring Boot mặc định dùng CGLIB.','Method `private` hoặc `final` không bị proxy CGLIB chặn được.']}]},
 {id:'rollback',h:'Quy tắc rollback',b:[
  {ul:['Mặc định rollback khi **RuntimeException** hoặc **Error** thoát ra khỏi method.','**Checked exception** mặc định vẫn **commit**. Muốn rollback: `@Transactional(rollbackFor = Exception.class)`.','Exception bị `catch` và nuốt bên trong method thì proxy không thấy, nên không rollback.','`@Transactional(readOnly = true)` cho method chỉ đọc: Hibernate bỏ dirty checking.']},
  {warn:['Gọi API bên ngoài hoặc gửi email bên trong transaction: giữ connection DB lâu, và nếu sau đó rollback thì email đã gửi không thu hồi được.']}]},
 {id:'propagation',h:'Propagation',b:[
  {code:`REQUIRED (mặc định)   có tx thì tham gia, chưa có thì tạo mới
REQUIRES_NEW          luôn tạo tx mới, tạm dừng tx hiện tại
                      → commit / rollback độc lập với tx bên ngoài
NESTED                savepoint bên trong tx hiện tại
SUPPORTS              có tx thì tham gia, không có thì chạy không tx
MANDATORY             bắt buộc phải có tx sẵn, không có thì ném lỗi
NOT_SUPPORTED, NEVER  chạy không có tx`},
  {ul:['Ví dụ REQUIRES_NEW: ghi audit log phải được lưu dù nghiệp vụ chính rollback.','Với REQUIRED, method con ném RuntimeException sẽ đánh dấu cả transaction là rollback-only. Method cha catch rồi cố commit sẽ gặp `UnexpectedRollbackException`.']}]},
 {id:'async',h:'@Async',b:[{ul:['Cần `@EnableAsync` trên một class cấu hình.','Cũng chạy qua proxy, nên gọi nội bộ trong cùng class vẫn chạy đồng bộ.','Kiểu trả về: `void` hoặc `CompletableFuture<T>`. Exception trong method `void` cần `AsyncUncaughtExceptionHandler`, nếu không sẽ bị mất.','Nên khai báo `ThreadPoolTaskExecutor` riêng với giới hạn rõ ràng.','Transaction không đi theo sang thread mới.']}]}
]},
{id:'s-jpa',t:'spring',title:'Spring Data JPA',intro:'FetchType, vấn đề N+1, LazyInitializationException và connection pool.',secs:[
 {id:'fetch',h:'FetchType',b:[
  {code:`@ManyToOne, @OneToOne      mặc định EAGER
@OneToMany, @ManyToMany    mặc định LAZY`},
  {ul:['**LAZY**: quan hệ chỉ được nạp khi truy cập lần đầu, qua proxy của Hibernate.','**EAGER**: luôn nạp cùng entity, kể cả khi không cần. Dễ gây N+1 và tải dữ liệu thừa.','Khuyến nghị: đặt mọi quan hệ là LAZY, ví dụ `@ManyToOne(fetch = FetchType.LAZY)`, rồi fetch chủ động theo từng use case.']}]},
 {id:'nplus1',h:'Vấn đề N+1',b:[
  '1 query lấy N bản ghi cha, rồi mỗi lần truy cập quan hệ lại sinh thêm 1 query: tổng cộng N+1 query.',
  {code:`List<Order> orders = orderRepo.findAll();       // 1 query
for (Order o : orders) {
    o.getCustomer().getName();                   // +1 query cho mỗi Order
}

// Cách 1: JOIN FETCH
@Query("select o from Order o join fetch o.customer")
List<Order> findAllWithCustomer();

// Cách 2: EntityGraph
@EntityGraph(attributePaths = "customer")
List<Order> findAll();`},
  {ul:['Cách 3: `spring.jpa.properties.hibernate.default_batch_fetch_size=50` để nạp theo lô bằng `IN (...)`.','Phát hiện: bật log SQL (logger `org.hibernate.SQL`) và đếm số query trong test.']},
  {warn:['`JOIN FETCH` một collection kèm phân trang: Hibernate tải hết rồi phân trang trong bộ nhớ.']}]},
 {id:'lazyinit',h:'Persistence context và LazyInitializationException',b:[{ul:['Quan hệ LAZY chỉ nạp được khi persistence context (session) còn mở, thường là trong phạm vi transaction.','Truy cập quan hệ LAZY sau khi session đóng sẽ ném `LazyInitializationException`. Hay gặp khi trả entity ra controller rồi Jackson serialize.','Cách đúng: trong tầng service, fetch đủ dữ liệu (JOIN FETCH, EntityGraph) rồi chuyển sang **DTO**.','`spring.jpa.open-in-view` mặc định bật (Boot in cảnh báo khi khởi động): giữ session mở tới hết request. Nó che lỗi nhưng giữ connection lâu và dễ sinh N+1 ngầm. Nên tắt.']}]},
 {id:'pool',h:'Connection pool',b:[
  {ul:['Spring Boot mặc định dùng **HikariCP**.','`maximum-pool-size` mặc định là 10. Pool to hơn không có nghĩa DB nhanh hơn, vì DB chỉ xử lý song song được trong giới hạn CPU và ổ đĩa.','Dấu hiệu thiếu connection: lỗi `Connection is not available, request timed out`. Thường do transaction quá dài hoặc gọi API ngoài trong transaction.']},
  {code:`spring:
  datasource:
    hikari:
      maximum-pool-size: 20
      connection-timeout: 3000`}]}
]},
{id:'s-web',t:'spring',title:'Spring MVC và REST API',intro:'Request đi qua những tầng nào, cách validate dữ liệu đầu vào và xử lý lỗi tập trung.',secs:[
 {id:'flow',h:'Luồng xử lý request',b:[
  {code:`Client
 → Tomcat → Filter chain (Spring Security, CORS, logging...)
 → DispatcherServlet
 → HandlerMapping: tìm controller method khớp URL
 → HandlerInterceptor.preHandle
 → HandlerAdapter: resolve tham số (@PathVariable, @RequestBody qua Jackson), gọi method
 → Giá trị trả về → HttpMessageConverter → JSON
 → Nếu có exception → @ControllerAdvice`},
  {ul:['`@RestController` = `@Controller` + `@ResponseBody`: giá trị trả về được ghi thẳng vào body, không coi là tên view.','Filter thuộc Servlet và chạy trước DispatcherServlet. Interceptor thuộc Spring MVC và biết handler nào sẽ chạy.','Dùng `ResponseEntity<T>` khi cần chủ động đặt status code và header.']}]},
 {id:'validation',h:'Validation',b:[
  {ul:['Cần dependency `spring-boot-starter-validation`.','Đặt ràng buộc trên DTO (`@NotBlank`, `@Email`, `@Size`, `@Min`...) và ghi `@Valid` trước `@RequestBody`.','Dữ liệu không hợp lệ: Spring ném `MethodArgumentNotValidException` và trả **400 Bad Request**.']},
  {code:`public record CreateUserRequest(
    @NotBlank String name,
    @NotBlank @Email String email) {}

@PostMapping("/users")
public UserDto create(@Valid @RequestBody CreateUserRequest req) { ... }`}]},
 {id:'errors',h:'Xử lý lỗi tập trung',b:[
  {ul:['`@RestControllerAdvice` + `@ExceptionHandler`: gom việc chuyển exception thành response về một chỗ.','Spring 6 có sẵn `ProblemDetail` theo chuẩn RFC 9457 (gồm `type`, `title`, `status`, `detail`).','Không trả stack trace hay thông báo lỗi nội bộ ra client.']},
  {code:`@RestControllerAdvice
class ApiErrors {
    @ExceptionHandler(NotFoundException.class)
    ProblemDetail notFound(NotFoundException e) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, e.getMessage());
    }
}`}]}
]},
{id:'s-security',t:'spring',title:'Spring Security',intro:'Filter chain, cách cấu hình ở Spring Security 6, và luồng xác thực bằng JWT.',secs:[
 {id:'chain',h:'Filter chain và SecurityFilterChain',b:[
  {ul:['Spring Security là một chuỗi Servlet Filter chạy trước DispatcherServlet.','Kết quả xác thực được lưu trong `SecurityContextHolder`, mặc định gắn với thread của request.','Spring Security 6 (Boot 3): khai báo bean `SecurityFilterChain`. `WebSecurityConfigurerAdapter` đã bị xóa.',"Phân quyền theo method: `@EnableMethodSecurity` và `@PreAuthorize(\"hasRole('ADMIN')\")`."]},
  {code:`@Bean
SecurityFilterChain api(HttpSecurity http) throws Exception {
    return http
        .csrf(c -> c.disable())
        .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
        .authorizeHttpRequests(a -> a
            .requestMatchers("/auth/**").permitAll()
            .anyRequest().authenticated())
        .oauth2ResourceServer(o -> o.jwt(Customizer.withDefaults()))
        .build();
}`}]},
 {id:'jwt',h:'Xác thực bằng JWT',b:[{ul:['Đăng nhập thành công: cấp **access token** ngắn hạn (5–15 phút) và **refresh token** dài hạn.','Mỗi request gửi header `Authorization: Bearer <token>`. Server kiểm tra chữ ký và hạn dùng, không cần tra session.','Vì không lưu trạng thái nên khó thu hồi access token: giữ hạn ngắn, lưu refresh token phía server để thu hồi được, và đổi refresh token mới sau mỗi lần dùng.','Mật khẩu lưu bằng `PasswordEncoder` (BCrypt), không bao giờ lưu dạng thô.']}]}
]},
{id:'s-test',t:'spring',title:'Testing trong Spring Boot',intro:'Chọn đúng loại test để chạy nhanh mà vẫn đủ tin cậy.',secs:[
 {id:'slices',h:'Unit test, test slice và integration test',b:[
  {code:`Unit test (JUnit + Mockito)         không load Spring, nhanh nhất
@WebMvcTest(UserController.class)   chỉ tầng web, có sẵn MockMvc
@DataJpaTest                        chỉ JPA và repository, rollback sau mỗi test
@SpringBootTest                     toàn bộ context, cho integration test`},
  {ul:['Trong test slice, bean ngoài slice (ví dụ service) phải mock bằng `@MockitoBean` (Boot 3.4+), bản cũ là `@MockBean`.','Test với DB thật: Testcontainers kết hợp `@ServiceConnection` (Boot 3.1+).','Mỗi tổ hợp cấu hình context khác nhau khiến Spring tạo context mới, làm test chậm.']},
  {code:`@WebMvcTest(UserController.class)
class UserControllerTest {
    @Autowired MockMvc mvc;
    @MockitoBean UserService userService;

    @Test
    void returns404WhenMissing() throws Exception {
        when(userService.find(1L)).thenThrow(new NotFoundException("..."));
        mvc.perform(get("/users/1")).andExpect(status().isNotFound());
    }
}`}]}
]},
{id:'s-ops',t:'spring',title:'Actuator và vận hành',intro:'Theo dõi sức khỏe và số liệu của ứng dụng khi chạy thật.',secs:[
 {id:'actuator',h:'Spring Boot Actuator',b:[
  {ul:['`/actuator/health`: trạng thái ứng dụng và các thành phần (DB, ổ đĩa...). Trên Kubernetes có thêm `/actuator/health/liveness` và `/actuator/health/readiness`.','**Liveness** thất bại: Kubernetes khởi động lại pod. **Readiness** thất bại: ngừng gửi traffic vào pod.','`/actuator/metrics` và `/actuator/prometheus` (qua Micrometer): số liệu JVM, HTTP, pool DB.','Mặc định qua HTTP chỉ mở `health`. Mở thêm bằng `management.endpoints.web.exposure.include`.']},
  {warn:['Không public `env`, `beans`, `heapdump`, `configprops` ra internet vì lộ cấu hình và dữ liệu nhạy cảm. Đặt actuator ở cổng riêng (`management.server.port`) hoặc bảo vệ bằng Security.']}]}
]}
];

/* ===== Bài học mới ===== */
LESSONS.push(
{id:'j-generics',t:'java',title:'Generics',intro:'Kiểm tra kiểu lúc biên dịch, type erasure, wildcard và nguyên tắc PECS.',secs:[
 {id:'erasure',h:'Type erasure',b:[
  {ul:['Generics chỉ tồn tại lúc biên dịch. Sau đó compiler **xóa** tham số kiểu, thay bằng `Object` hoặc bound (`<T extends Number>` thành `Number`) và tự chèn ép kiểu.','Hệ quả: không viết được `new T()`, `new T[]`, `T.class`; không overload được `f(List<String>)` với `f(List<Integer>)`.','Cần kiểu lúc runtime thì truyền `Class<T>` hoặc `Supplier<T>`.','Không dùng kiểu nguyên thủy: `List<int>` sai, phải viết `List<Integer>`.']},
  {code:`<T> T create(Supplier<T> factory) { return factory.get(); }
User u = create(User::new);`}]},
 {id:'wildcard',h:'Invariance, wildcard và PECS',b:[
  {ul:['Generics là **invariant**: `List<Integer>` không phải `List<Number>`, dù Integer là con của Number.','`? extends T`: đọc ra được kiểu T nhưng không thêm vào được. Dùng cho nguồn dữ liệu (**producer**).','`? super T`: thêm được T, nhưng đọc ra chỉ là Object. Dùng cho nơi nhận dữ liệu (**consumer**).','Ghi nhớ **PECS**: Producer Extends, Consumer Super.']},
  {code:`double sum(List<? extends Number> nums) { ... }        // chỉ đọc
void fill(List<? super Integer> out) { out.add(1); }   // ghi vào`}]}
]},
{id:'j-functional',t:'java',title:'Lambda và functional interface',intro:'Dùng hàm như một giá trị: functional interface, biến trong lambda và method reference.',secs:[
 {id:'fi',h:'Functional interface',b:[
  {ul:['Interface có **đúng một** abstract method; có thể thêm default và static method.','`@FunctionalInterface` để compiler báo lỗi nếu lỡ thêm abstract method thứ hai.','Bốn interface cốt lõi: `Supplier<T>` () → T, `Consumer<T>` T → void, `Function<T, R>` T → R, `Predicate<T>` T → boolean.','Biến thể: `BiFunction`, `UnaryOperator`, `BinaryOperator`, và bản cho kiểu nguyên thủy như `IntPredicate` để tránh boxing.']},
  {code:`Predicate<String> notBlank = s -> !s.isBlank();
Function<String, Integer> length = String::length;
Supplier<List<String>> newList = ArrayList::new;
Consumer<String> printer = System.out::println;`}]},
 {id:'capture',h:'Biến dùng trong lambda',b:[
  {ul:['Lambda dùng được biến cục bộ bên ngoài nếu biến đó **final hoặc effectively final** (không bị gán lại sau khi khởi tạo).','Lý do: lambda có thể chạy sau, ở thread khác, nên chỉ mang theo bản chụp của giá trị.','Field và biến static thì sửa được, nhưng cẩn thận race condition khi chạy song song.']},
  {warn:['Đếm trong `forEach` bằng biến cục bộ là lỗi biên dịch. Dùng `count()` hoặc `reduce`.']}]},
 {id:'methodref',h:'Method reference',b:[
  {code:`Integer::parseInt      // static:                    s -> Integer.parseInt(s)
System.out::println    // instance cụ thể:           x -> System.out.println(x)
String::toUpperCase    // instance là tham số đầu:   s -> s.toUpperCase()
ArrayList::new         // constructor:               () -> new ArrayList<>()`}]}
]},
{id:'j-patterns',t:'java',title:'Design pattern và SOLID',intro:'Năm nguyên tắc SOLID, Singleton an toàn đa luồng và các pattern hay được hỏi.',secs:[
 {id:'solid',h:'SOLID',b:[
  {code:`S  Single Responsibility   mỗi class chỉ có một lý do để thay đổi
O  Open/Closed             mở để mở rộng, đóng để sửa đổi
L  Liskov Substitution     lớp con thay được lớp cha mà không sai hành vi
I  Interface Segregation   nhiều interface nhỏ tốt hơn một interface "béo"
D  Dependency Inversion    phụ thuộc vào abstraction, không vào chi tiết`},
  {ul:['Spring DI là cách hiện thực chữ D: service phụ thuộc interface `PaymentGateway`, Spring inject implementation cụ thể.','Ví dụ vi phạm L hay gặp: `Square extends Rectangle` làm `setWidth` có hành vi bất ngờ.']}]},
 {id:'singleton',h:'Singleton an toàn đa luồng',b:[
  {code:`// Holder: lazy, an toàn, không cần synchronized
class Config {
    private Config() {}
    private static class Holder { static final Config INSTANCE = new Config(); }
    static Config get() { return Holder.INSTANCE; }
}

// Double-checked locking: bắt buộc volatile
private static volatile Config instance;
static Config get() {
    if (instance == null) {
        synchronized (Config.class) {
            if (instance == null) instance = new Config();
        }
    }
    return instance;
}`},
  {ul:['Thiếu `volatile`, thread khác có thể thấy tham chiếu trước khi constructor chạy xong.','`enum Config { INSTANCE; }` là cách ngắn nhất, chống được cả reflection và serialization.','Trong ứng dụng Spring, cứ để container quản lý bean singleton.']}]},
 {id:'common',h:'Các pattern hay gặp',b:[
  {ul:['**Builder**: tạo object nhiều tham số tùy chọn (Lombok `@Builder`, `HttpRequest.newBuilder()`).','**Factory**: ẩn logic chọn class cần tạo (`List.of`, `LocalDate.of`).','**Strategy**: nhiều cách xử lý hoán đổi được qua một interface, thay cho chuỗi if-else.','**Observer**: phát sự kiện cho nhiều bên lắng nghe (`ApplicationEvent` của Spring).','**Proxy**, **Template Method**: Spring dùng khắp nơi (`@Transactional`, `JdbcTemplate`).']},
  {code:`interface FeeStrategy { BigDecimal fee(BigDecimal amount); }

@Component("momo") class MomoFee implements FeeStrategy { ... }
@Component("card") class CardFee implements FeeStrategy { ... }

@Service
class FeeService {
    private final Map<String, FeeStrategy> strategies;   // key = tên bean
    FeeService(Map<String, FeeStrategy> s) { this.strategies = s; }
    BigDecimal fee(String type, BigDecimal amount) {
        return strategies.get(type).fee(amount);
    }
}`}]}
]},
{id:'s-cache',t:'spring',title:'Cache, lập lịch và sự kiện',intro:'Tăng tốc bằng cache, chạy việc định kỳ, và tách module bằng event.',secs:[
 {id:'cache',h:'Spring Cache',b:[
  {ul:['Bật bằng `@EnableCaching`. `@Cacheable` trả kết quả từ cache nếu đã có key; `@CachePut` luôn chạy method và cập nhật cache; `@CacheEvict` xóa.','Key mặc định tạo từ tham số method; tùy chỉnh bằng `key = "#id"`.','Chạy qua proxy, nên gọi nội bộ trong cùng class không dùng cache.','Local cache (Caffeine) nhanh nhưng mỗi instance một bản; Redis dùng chung giữa các instance.']},
  {code:`@Cacheable(value = "users", key = "#id")
public UserDto findById(Long id) { ... }

@CacheEvict(value = "users", key = "#dto.id")
public void update(UserDto dto) { ... }`},
  {warn:['Quên evict khi cập nhật thì người dùng thấy dữ liệu cũ. Luôn đặt thời gian hết hạn (TTL).']}]},
 {id:'schedule',h:'Lập lịch với @Scheduled',b:[
  {code:`@Scheduled(fixedRate = 5000)       // mỗi 5 giây, tính từ lúc lần trước BẮT ĐẦU
@Scheduled(fixedDelay = 5000)      // 5 giây sau khi lần trước KẾT THÚC
@Scheduled(cron = "0 0 2 * * *")   // 2:00 sáng mỗi ngày (giây phút giờ ngày tháng thứ)`},
  {ul:['Bật bằng `@EnableScheduling`. Mặc định các job chạy trên một thread; tăng `spring.task.scheduling.pool.size` nếu có nhiều job.','Chạy nhiều instance thì job chạy trùng ở mọi instance: dùng ShedLock hoặc chỉ định một instance chạy.']}]},
 {id:'events',h:'Sự kiện trong ứng dụng',b:[
  {ul:['Phát: `publisher.publishEvent(new OrderPlaced(id))`. Nghe: `@EventListener`.','`@TransactionalEventListener(phase = AFTER_COMMIT)` chỉ chạy khi transaction commit thành công; hợp cho gửi email, push notification.','Kết hợp `@Async` để listener không làm chậm request chính.','Event giúp module đặt hàng không phụ thuộc trực tiếp vào module email.']}]}
]},
{id:'s-micro',t:'spring',title:'Microservices với Spring',intro:'Gọi service khác, chịu lỗi, và giữ dữ liệu nhất quán khi không có transaction chung.',secs:[
 {id:'client',h:'Gọi service khác',b:[
  {ul:['`RestClient` (Boot 3.2+): API đồng bộ, viết dạng chuỗi. `WebClient` cho lập trình reactive. `RestTemplate` đang ở chế độ bảo trì.','HTTP interface (`@HttpExchange`) hoặc OpenFeign: chỉ khai báo interface, framework sinh client.','Luôn đặt connect timeout và read timeout; thiếu timeout thì một service chậm có thể giữ thread mãi.']},
  {code:`RestClient client = RestClient.builder().baseUrl("http://inventory").build();
StockDto stock = client.get().uri("/stock/{sku}", sku)
        .retrieve().body(StockDto.class);`}]},
 {id:'resilience',h:'Chịu lỗi: timeout, retry, circuit breaker',b:[
  {ul:['**Timeout**: không chờ vô hạn.','**Retry**: có giới hạn số lần và thời gian chờ tăng dần, chỉ cho thao tác idempotent.','**Circuit breaker** (Resilience4j): lỗi vượt ngưỡng thì chuyển OPEN, trả lỗi hoặc fallback ngay; hết thời gian chờ thì chuyển HALF_OPEN thử vài request.','**Bulkhead**: giới hạn số lời gọi đồng thời tới một service để không cạn thread.']},
  {code:`@CircuitBreaker(name = "inventory", fallbackMethod = "stockFallback")
public StockDto getStock(String sku) { ... }`}]},
 {id:'saga',h:'Saga: nghiệp vụ trải qua nhiều service',b:[
  {ul:['Mỗi service có DB riêng nên không dùng được một transaction ACID chung.','Saga chia nghiệp vụ thành chuỗi transaction cục bộ. Bước nào thất bại thì chạy **hành động bù trừ** cho các bước đã xong (hoàn kho, hủy đơn).','Hai kiểu: **orchestration** (một service điều phối) và **choreography** (các service phản ứng theo event).','Dữ liệu nhất quán sau một khoảng thời gian (eventual consistency), không tức thì.']}]},
 {id:'outbox',h:'Outbox pattern',b:[
  {ul:['Vấn đề: lưu DB và gửi message là hai hệ thống khác nhau; một bên thành công, bên kia thất bại thì dữ liệu lệch.','Giải pháp: trong cùng transaction, ghi dữ liệu nghiệp vụ **và** một dòng vào bảng `outbox`.','Một tiến trình riêng (đọc định kỳ, hoặc Debezium đọc log của DB) gửi các dòng outbox lên Kafka/RabbitMQ rồi đánh dấu đã gửi.','Consumer phải xử lý được message trùng (idempotent), vì message có thể được gửi hơn một lần.']}]}
]}
);

/* ===== Mục mới bổ sung cho các bài sẵn có ===== */
const EXTRA_SECS={
'j-oop':[
 {id:'access',h:'Phạm vi truy cập',b:[{code:`              cùng class  cùng package  lớp con khác package  nơi khác
private           ✓
(mặc định)        ✓            ✓
protected         ✓            ✓               ✓
public            ✓            ✓               ✓                  ✓`},{ul:['Chọn phạm vi hẹp nhất có thể, chỉ mở rộng khi thật cần.']}]},
 {id:'passbyvalue',h:'Java luôn truyền tham trị',b:[{ul:['Khi gọi method, Java sao chép **giá trị** của đối số. Với object, giá trị đó là **tham chiếu**.','Method sửa object qua tham chiếu (`sb.append(...)`) thì bên ngoài thấy thay đổi.','Method gán tham số sang object khác (`sb = new ...`) chỉ đổi bản sao; biến bên ngoài vẫn trỏ object cũ.','Vì vậy không viết được hàm `swap(a, b)` hoán đổi hai biến của người gọi.']}]}],
'j-exception':[
 {id:'resources',h:'try-with-resources',b:[{ul:['Dùng cho object implement `AutoCloseable`.','Nhiều tài nguyên được **đóng theo thứ tự ngược** với lúc mở.','Nếu cả thân try và `close()` đều ném exception, exception của thân try được giữ; exception lúc close được gắn vào dạng **suppressed** (`e.getSuppressed()`).']}]},
 {id:'custom',h:'Exception nghiệp vụ',b:[{ul:['Đặt tên nói rõ lỗi: `InsufficientBalanceException`, `OrderNotFoundException`.','Thường kế thừa `RuntimeException`: chữ ký method gọn, và `@Transactional` rollback mặc định.','Truyền message rõ ràng và cause gốc; có thể kèm mã lỗi để client xử lý.','Chuyển sang HTTP status ở `@RestControllerAdvice`, ví dụ not found thành 404.']},
  {code:`public class InsufficientBalanceException extends RuntimeException {
    public InsufficientBalanceException(long accountId, BigDecimal need) {
        super("Tài khoản " + accountId + " thiếu " + need);
    }
}`}]}],
'j-collections':[
 {id:'choose',h:'Chọn collection theo nhu cầu',b:[{code:`Cần                                   Dùng
Không trùng, giữ thứ tự chèn          LinkedHashSet
Không trùng, sắp xếp                  TreeSet
Map giữ thứ tự chèn / làm LRU cache   LinkedHashMap (accessOrder = true)
Hàng đợi ưu tiên                      PriorityQueue
Stack hoặc queue hai đầu              ArrayDeque`},
  {ul:['`Arrays.asList(...)`: kích thước cố định, `set` được nhưng `add`/`remove` ném `UnsupportedOperationException`.','`List.of(...)`: bất biến hoàn toàn, không nhận null.','Muốn list sửa tự do: `new ArrayList<>(List.of(...))`.']},
  {code:`class Lru<K, V> extends LinkedHashMap<K, V> {
    private final int max;
    Lru(int max) { super(16, 0.75f, true); this.max = max; }   // true = theo thứ tự truy cập
    @Override protected boolean removeEldestEntry(Map.Entry<K, V> e) { return size() > max; }
}`}]}],
'j-concurrency':[
 {id:'coordination',h:'wait, sleep và phối hợp giữa các thread',b:[{ul:['`Thread.sleep()`: tạm dừng nhưng **vẫn giữ khóa** đang có.','`obj.wait()`: phải gọi trong `synchronized(obj)`; **nhả khóa** và chờ `notify()` hoặc `notifyAll()`.','Nên dùng công cụ cấp cao: `BlockingQueue` (producer-consumer), `CountDownLatch` (chờ N việc xong), `Semaphore` (giới hạn số lượng đồng thời).']}]},
 {id:'deadlock',h:'Deadlock',b:[{ul:['Xảy ra khi các thread giữ khóa và chờ khóa của nhau thành vòng tròn.','Phòng tránh: lấy khóa theo **cùng một thứ tự** ở mọi nơi; dùng `tryLock(timeout)`; giữ khóa ngắn nhất có thể.','Phát hiện: thread dump (`jstack <pid>`) ghi rõ "Found one Java-level deadlock".']}]},
 {id:'async',h:'CompletableFuture',b:[{code:`var user   = CompletableFuture.supplyAsync(() -> userApi.get(id), ioPool);
var orders = CompletableFuture.supplyAsync(() -> orderApi.list(id), ioPool);

Profile p = user.thenCombine(orders, Profile::new)
                .orTimeout(2, TimeUnit.SECONDS)
                .exceptionally(ex -> Profile.empty())
                .join();`},
  {ul:['`thenApply` biến đổi kết quả, `thenCompose` nối tiếp một future khác, `thenCombine` gộp hai future, `allOf` chờ tất cả.','Không truyền executor thì dùng `ForkJoinPool.commonPool()`, không hợp cho tác vụ I/O chậm.']}]}],
'j-stream':[
 {id:'collectors',h:'map, flatMap và Collectors',b:[{ul:['`map`: một phần tử thành một phần tử. `flatMap`: một phần tử thành một stream, rồi trải phẳng tất cả.','`Collectors.groupingBy(key, downstream)`: nhóm theo key; downstream như `counting()`, `toList()`, `summingInt()`.','`Collectors.toMap(k, v)` ném `IllegalStateException` khi trùng key; truyền thêm hàm gộp `(a, b) -> b`.','`partitioningBy(predicate)`: chia thành hai nhóm true và false.']},
  {code:`List<String> tags = posts.stream()
        .flatMap(p -> p.getTags().stream())
        .distinct().toList();

Map<String, Long> byCity = users.stream()
        .collect(Collectors.groupingBy(User::getCity, Collectors.counting()));`}]}],
'j-jvm':[
 {id:'classload',h:'Nạp class',b:[{ul:['Ba ClassLoader chính: **Bootstrap** (lớp lõi trong `java.base`), **Platform**, **Application** (classpath của bạn).','**Parent delegation**: khi được yêu cầu nạp class, ClassLoader hỏi cha trước; cha không tìm thấy mới tự nạp.','Nhờ vậy code ứng dụng không thể thay thế `java.lang.String` bằng bản tự viết.','Static block chạy một lần khi class được khởi tạo lần đầu.']}]},
 {id:'oom',h:'Điều tra OutOfMemoryError',b:[{ul:['Đọc kỹ thông báo: `Java heap space`, `Metaspace`, `unable to create native thread` là ba vấn đề khác nhau.','Bật sẵn `-XX:+HeapDumpOnOutOfMemoryError` trên production.','Mở heap dump bằng Eclipse MAT: xem Leak Suspects và dominator tree để biết object nào giữ nhiều bộ nhớ.','Xem GC log: heap tăng dần không giảm là dấu hiệu leak; tăng đột biến thường do một request tải quá nhiều dữ liệu.']},{warn:['Chỉ tăng `-Xmx` khi đã chắc không có leak.']}]}],
'j-modern':[
 {id:'var',h:'var (Java 10)',b:[{ul:['Compiler suy ra kiểu từ vế phải; biến vẫn có **kiểu tĩnh**, không phải kiểu động.','Chỉ dùng cho biến cục bộ có khởi tạo, biến vòng lặp và tham số lambda.','Không dùng cho field, tham số method, kiểu trả về; không viết được `var x = null;`.']}]},
 {id:'pattern',h:'Pattern matching',b:[{code:`// instanceof (Java 16)
if (obj instanceof String s && !s.isBlank()) { use(s); }

// switch (Java 21), có điều kiện "when"
String label = switch (obj) {
    case Integer i when i > 40 -> "big int";
    case Integer i             -> "int";
    case String s              -> "string";
    case null                  -> "null";
    default                    -> "other";
};`},{ul:['Các case được xét **theo thứ tự**; case cụ thể hơn phải đặt trước, nếu không compiler báo lỗi.']}]}],
's-core':[
 {id:'startup',h:'Server nhúng và chạy code lúc khởi động',b:[{ul:['`spring-boot-starter-web` mặc định nhúng **Tomcat**; có thể đổi sang Jetty hoặc Undertow. WebFlux dùng Netty.','`CommandLineRunner` / `ApplicationRunner`: chạy một lần sau khi context sẵn sàng.','`ApplicationReadyEvent`: ứng dụng đã sẵn sàng nhận request.']},
  {code:`@Component
class WarmUp implements ApplicationRunner {
    public void run(ApplicationArguments args) { cache.preload(); }
}`}]}],
's-config':[
 {id:'value',h:'@Value và placeholder',b:[{ul:['`@Value("${app.timeout:30}")`: đọc thuộc tính `app.timeout`, không có thì dùng **30**.','`${...}` là placeholder thuộc tính; `#{...}` là biểu thức SpEL.','Nhiều thuộc tính liên quan thì gom vào `@ConfigurationProperties` thay vì rải nhiều `@Value`.']}]}],
's-bean':[
 {id:'stereotype',h:'Các annotation stereotype',b:[{ul:['`@Service`, `@Controller`, `@Repository` đều là `@Component`, chỉ mang thêm ý nghĩa về tầng.','Chỉ `@Repository` có hành vi thêm: dịch exception của DB thành `DataAccessException`.','`@Configuration` dùng proxy CGLIB để các method `@Bean` gọi lẫn nhau vẫn nhận cùng một singleton.']}]},
 {id:'lazy',h:'@Lazy và thời điểm tạo bean',b:[{ul:['Mặc định bean singleton được tạo **ngay lúc khởi động**, giúp phát hiện lỗi cấu hình sớm.','`@Lazy`: chỉ tạo khi được dùng lần đầu.','`spring.main.lazy-initialization=true`: bật lazy toàn cục, khởi động nhanh hơn nhưng lỗi lộ ra muộn, khi có request đầu tiên.']}]}],
's-proxy':[
 {id:'aop',h:'Spring AOP',b:[{ul:['**Aspect**: class chứa logic cắt ngang như log, đo thời gian, kiểm quyền.','**Pointcut**: biểu thức chọn method để áp dụng, ví dụ `@annotation(Timed)`.','**Advice**: `@Before`, `@AfterReturning`, `@AfterThrowing`, `@After`, `@Around`.','`@Around` bọc toàn bộ lời gọi: tự gọi `proceed()`, có thể bỏ qua, đổi tham số hoặc đổi kết quả.']},
  {code:`@Aspect @Component
class TimingAspect {
    @Around("@annotation(Timed)")
    Object time(ProceedingJoinPoint pjp) throws Throwable {
        long start = System.nanoTime();
        try { return pjp.proceed(); }
        finally { log.info("{} mất {} ms", pjp.getSignature(), (System.nanoTime() - start) / 1_000_000); }
    }
}`}]},
 {id:'isolation',h:'Isolation level',b:[{code:`                    dirty read   non-repeatable read   phantom read
READ_UNCOMMITTED       có             có                   có
READ_COMMITTED         không          có                   có
REPEATABLE_READ        không          không                có*
SERIALIZABLE           không          không                không
* InnoDB của MySQL chặn phần lớn phantom read nhờ MVCC và gap lock`},
  {ul:['Mặc định: PostgreSQL, Oracle, SQL Server dùng READ_COMMITTED; MySQL InnoDB dùng REPEATABLE_READ.','`@Transactional(isolation = Isolation.DEFAULT)` dùng mức mặc định của DB.','Mức càng cao càng an toàn nhưng càng nhiều khóa và càng chậm.']}]}],
's-jpa':[
 {id:'repo',h:'Repository của Spring Data',b:[{ul:['Kế thừa `JpaRepository<Entity, Id>` là có sẵn CRUD, phân trang, sắp xếp.','**Derived query**: `findByEmailAndStatus`, `findTop10ByOrderByCreatedAtDesc`, `existsByEmail`... Spring sinh query từ tên method.','`@Query` cho JPQL hoặc SQL (`nativeQuery = true`). Câu UPDATE/DELETE cần thêm `@Modifying` và transaction.','Phân trang: tham số `Pageable`, trả về `Page<T>` (có tổng số, tốn thêm câu count) hoặc `Slice<T>` (không đếm, nhanh hơn).']},
  {code:`interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
    Page<User> findByStatus(Status status, Pageable pageable);

    @Modifying
    @Query("update User u set u.active = false where u.lastLogin < :before")
    int deactivateInactive(@Param("before") Instant before);
}

repo.findByStatus(ACTIVE, PageRequest.of(0, 20, Sort.by("createdAt").descending()));`}]},
 {id:'dirty',h:'Trạng thái entity và dirty checking',b:[{code:`transient ──persist()──► managed ──đóng session──► detached
                           │
                        remove()
                           ▼
                        removed`},
  {ul:['Entity **managed** được Hibernate theo dõi: đổi field rồi để transaction commit là đủ, không bắt buộc gọi `save()`.','Hibernate so với bản chụp lúc load (dirty checking) và tự sinh câu UPDATE khi flush.','Entity **detached** (ví dụ dựng từ dữ liệu request) phải `save()`/`merge()` để gắn lại.']}]},
 {id:'locking',h:'Khóa lạc quan và khóa bi quan',b:[{ul:['**Optimistic**: thêm field `@Version`. Câu UPDATE kèm `where version = ?`; nếu đã có người sửa trước thì ném `OptimisticLockException`. Hợp khi xung đột hiếm.','**Pessimistic**: `@Lock(LockModeType.PESSIMISTIC_WRITE)` sinh `SELECT ... FOR UPDATE`, người khác phải chờ. Hợp khi xung đột thường xuyên như trừ tồn kho.','Cách khác: câu UPDATE nguyên tử `update account set balance = balance - 30 where id = ? and balance >= 30`.']}]}],
's-web':[
 {id:'params',h:'Nhận dữ liệu từ request',b:[{code:`GET /users/42?fields=name      Authorization: Bearer ...

@GetMapping("/users/{id}")
UserDto get(@PathVariable Long id,                            // 42
            @RequestParam(required = false) String fields,    // "name"
            @RequestHeader("Authorization") String auth) { ... }

@PostMapping("/users")
UserDto create(@Valid @RequestBody CreateUserRequest body) { ... }   // JSON trong body`}]},
 {id:'rest',h:'Thiết kế REST',b:[{code:`GET    /orders         lấy danh sách     200
GET    /orders/{id}    lấy một           200, 404
POST   /orders         tạo mới           201 + header Location
PUT    /orders/{id}    thay toàn bộ      200 hoặc 204
PATCH  /orders/{id}    sửa một phần      200
DELETE /orders/{id}    xóa               204`},
  {ul:['Đặt tên tài nguyên bằng danh từ số nhiều, không dùng động từ trong URL.','**Idempotent**: GET, PUT, DELETE gọi nhiều lần cho cùng kết quả. POST thì không, nên retry thanh toán cần Idempotency-Key.','Mã lỗi: 400 dữ liệu sai, 401 chưa xác thực, 403 không có quyền, 404 không có, 409 xung đột, 500 lỗi server.']}]},
 {id:'cors',h:'CORS',b:[{ul:['Trình duyệt chặn JavaScript gọi API khác **origin** (giao thức + domain + cổng), trừ khi server cho phép.','Với request không đơn giản, trình duyệt gửi **preflight** `OPTIONS` trước.','Cấu hình: `@CrossOrigin` trên controller, hoặc bean `CorsConfigurationSource` kèm `http.cors(...)` khi dùng Spring Security.','CORS là cơ chế của trình duyệt; gọi từ server khác hay Postman không bị ảnh hưởng.']}]}],
's-security':[
 {id:'authz',h:'Xác thực và phân quyền',b:[{ul:['**Authentication**: bạn là ai (đăng nhập, kiểm tra token). Thất bại: **401 Unauthorized**.','**Authorization**: bạn được làm gì (role, permission). Thất bại: **403 Forbidden**.','Role trong Spring là authority có tiền tố `ROLE_`: `hasRole("ADMIN")` tương đương `hasAuthority("ROLE_ADMIN")`.']}]},
 {id:'password',h:'Lưu mật khẩu',b:[{ul:['Lưu bằng hàm băm chậm có salt: **BCrypt** (mặc định), Argon2, SCrypt, thông qua `PasswordEncoder`.','Không bao giờ giải mã mật khẩu: so khớp bằng `encoder.matches(raw, hash)`.','Không dùng MD5, SHA-1 hay SHA-256 thuần vì quá nhanh, dễ bị dò.']}]},
 {id:'csrf',h:'CSRF',b:[{ul:['CSRF lợi dụng việc **trình duyệt tự gửi cookie** khi người dùng vào trang độc hại.','API nhận token qua header `Authorization` và không dùng session cookie: trình duyệt không tự đính token, nên thường tắt CSRF.','Ứng dụng dùng session cookie, hoặc để JWT trong cookie: phải giữ CSRF protection và đặt cookie `SameSite`.']}]}],
's-test':[
 {id:'mockito',h:'Mockito và test tầng dữ liệu',b:[{code:`@ExtendWith(MockitoExtension.class)
class OrderServiceTest {
    @Mock OrderRepository repo;
    @InjectMocks OrderService service;

    @Test
    void cancel_marksOrderCancelled() {
        when(repo.findById(1L)).thenReturn(Optional.of(new Order(1L)));
        service.cancel(1L);
        verify(repo).save(argThat(o -> o.isCancelled()));
    }
}`},
  {ul:['`when(...).thenReturn(...)`: giả lập kết quả. `verify(...)`: kiểm tra đã gọi đúng.','`@DataJpaTest`: mỗi test chạy trong transaction và **rollback** khi xong, không ảnh hưởng test khác.','Muốn test với DB thật thay vì DB nhúng: `@AutoConfigureTestDatabase(replace = NONE)` kèm Testcontainers.']}]}],
's-ops':[
 {id:'logging',h:'Logging',b:[{ul:['Mặc định: **SLF4J** (API) + **Logback** (phần thực thi).','Đổi mức log: `logging.level.com.myapp=DEBUG`.','Dùng placeholder `log.info("Order {} created", id)`, không nối chuỗi.','Không log mật khẩu, token, số thẻ. Production nên log dạng JSON để hệ thống tập trung (ELK, Loki) dễ tìm kiếm.']}]},
 {id:'tracing',h:'Distributed tracing',b:[{ul:['Mỗi request có một **traceId**; mỗi bước xử lý là một **span**.','Micrometer Tracing (Boot 3) tự truyền traceId qua header giữa các service và in vào log.','Gửi dữ liệu tới Zipkin, Jaeger hoặc hệ thống OpenTelemetry để xem toàn bộ hành trình và chỗ chậm.']}]}]
};
LESSONS.forEach(l=>{if(EXTRA_SECS[l.id])l.secs.push(...EXTRA_SECS[l.id])});

/* ===== Phân nhóm: Java/Spring → nhóm kiến thức → bài ===== */
const GROUPS=[
 {id:'g-jbase',t:'java',name:'Nền tảng ngôn ngữ',les:['j-oop','j-string','j-exception','j-generics']},
 {id:'g-jdata',t:'java',name:'Collections và lập trình hàm',les:['j-collections','j-functional','j-stream']},
 {id:'g-jrun',t:'java',name:'Đa luồng, JVM và Java mới',les:['j-concurrency','j-jvm','j-modern']},
 {id:'g-jdesign',t:'java',name:'Thiết kế',les:['j-patterns']},
 {id:'g-sbase',t:'spring',name:'Nền tảng Spring',les:['s-core','s-config','s-bean','s-proxy']},
 {id:'g-sdata',t:'spring',name:'Dữ liệu',les:['s-jpa']},
 {id:'g-sweb',t:'spring',name:'Web và bảo mật',les:['s-web','s-security']},
 {id:'g-sops',t:'spring',name:'Kiểm thử, vận hành và hệ thống',les:['s-test','s-ops','s-cache','s-micro']}
];
const ORDER=GROUPS.flatMap(g=>g.les);
LESSONS.sort((a,b)=>ORDER.indexOf(a.id)-ORDER.indexOf(b.id));
GROUPS.forEach(g=>g.les.forEach(id=>{LESSONS.find(l=>l.id===id).grp=g.id}));

const LES=Object.fromEntries(LESSONS.map(l=>[l.id,l]));
const GRP=Object.fromEntries(GROUPS.map(g=>[g.id,g]));
const secOf=(l,s)=>LES[l].secs.find(x=>x.id===s);
