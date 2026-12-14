package life;

import java.util.*;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import static org.springframework.http.HttpStatus.BAD_REQUEST;

@SpringBootApplication
@RestController
public class Game {
    public static void main(String[] args) { SpringApplication.run(Game.class, args); }

    record Option(String label, int... changes) {}
    record Event(String title, String story, Option... options) {}
    record Result(int[] stats, List<String> log, Event event, String ending) {}

    static final List<Event> EVENTS = List.of(
        new Event("첫 월급이 들어왔다", "통장에 처음으로 내 이름으로 번 돈이 찍혔다. 퇴근길, 역 앞에서 발걸음이 멈춘다.",
            new Option("야간 수업에 등록한다", -12, -4, 0, 20),
            new Option("친구와 첫 기차 여행을 떠난다", -15, 8, 18, 0),
            new Option("주말에도 일해 목돈을 모은다", 26, -10, -4, 5)),
        new Event("나만의 방", "버스로 두 시간 걸리는 직장 근처에 작은 방이 나왔다. 창문을 열면 호수가 보인다.",
            new Option("직장 앞에 방을 얻는다", -18, 18, 0, 5),
            new Option("친구와 집을 나눠 쓴다", 5, -3, 16, 0),
            new Option("통근하며 오디오북을 듣는다", 16, -9, 0, 12)),
        new Event("다시 온 초대장", "오래전 인연이 내게 새 일을 제안했다. 마침 회사에서도 승진 기회가 생겼다.",
            new Option("함께 작은 가게를 연다", -22, -6, 12, 24),
            new Option("회사에서 새 팀을 맡는다", 25, -12, 0, 13),
            new Option("한 달만 쉬어 간다", -10, 22, 6, 0)),
        new Event("아주 긴 토요일", "몇 달 만에 일정이 없는 주말. 휴대폰에는 부재중 전화가 두 통 와 있다.",
            new Option("가족과 저녁을 먹는다", -5, 4, 17, 0),
            new Option("호숫가 달리기를 시작한다", 0, 20, -3, 3),
            new Option("밀린 외주를 마무리한다", 24, -8, -5, 8)),
        new Event("낡은 셔터 앞에서", "자주 가던 동네 책방이 문을 닫는다. 주인아저씨가 공간을 이어받을 사람을 찾고 있다.",
            new Option("동네 사람들과 운영한다", -15, -4, 19, 12),
            new Option("온라인 서점으로 바꿔 본다", -20, -7, 3, 24),
            new Option("주말 독서 모임을 꾸린다", 0, 5, 10, 7)),
        new Event("비가 그친 아침", "어젯밤 폭우로 지하에 물이 찼다. 오늘은 오래 준비한 발표가 있는 날이다.",
            new Option("이웃과 함께 물을 퍼낸다", 0, -7, 22, 4),
            new Option("수리를 맡기고 발표하러 간다", -12, 0, 0, 20),
            new Option("오전에 정리하고 오후에 일한다", 12, -12, 4, 8)),
        new Event("두 번째 명함", "첫 직장에서 알던 동료가 전화를 걸었다. 이제는 내 방식대로 일해 보고 싶다.",
            new Option("독립해 내 이름을 건다", -15, -6, 0, 22),
            new Option("경험을 살려 강의를 연다", 12, -5, 12, 8),
            new Option("근무일을 주 4일로 줄인다", -8, 18, 8, 0)),
        new Event("창고 속 상자", "오래된 상자에서 스무 살의 나를 만났다.",
            new Option("그 시절 사람들을 다시 만난다", -6, 4, 22, 0),
            new Option("오래 묵힌 꿈을 다시 배운다", -11, 8, 0, 20),
            new Option("추억을 글로 써서 기고한다", 12, 0, 4, 10)),
        new Event("호수 너머로", "다른 도시에서 1년만 일해 보지 않겠냐는 편지가 왔다. 이곳엔 내가 아는 얼굴이 참 많다.",
            new Option("새 도시로 떠난다", 24, -5, -12, 16),
            new Option("이곳에서 후배를 키운다", 4, -3, 15, 10),
            new Option("두 도시를 천천히 여행한다", -14, 15, 6, 8)),
        new Event("마지막 출근길", "늘 같은 시간에 타던 버스에 올랐다. 내일부터는 아침을 마음대로 쓸 수 있다.",
            new Option("작은 텃밭을 가꾼다", -6, 20, 4, 0),
            new Option("동네 아이들에게 기술을 가르친다", 0, -3, 16, 12),
            new Option("조금 더 일해 여윳돈을 만든다", 25, -9, -3, 0)),
        new Event("파란 대문", "호숫가의 빈집에 불이 켜졌다. 마을에서 한 사람씩 이 공간을 맡아 달라고 한다.",
            new Option("누구나 쉬는 정원을 만든다", -12, 12, 13, 0),
            new Option("내가 모은 책을 전시한다", -8, 0, 8, 18),
            new Option("작은 주말 시장을 연다", 15, -5, 10, 6)),
        new Event("미래에 띄우는 편지", "스무 살의 누군가가 삶에서 가장 소중한 것이 뭐냐고 묻는다. 한 문장만 적어 보자.",
            new Option("“곁에 있는 사람을 자주 만나렴.”", 0, 4, 17, 0),
            new Option("“새로운 걸 배우는 데 늦은 때는 없어.”", 0, 0, 3, 18),
            new Option("“가끔은 멈춰서 숨을 고르렴.”", 0, 18, 0, 0))
    );

    // Replay the full path so a client cannot supply its own scores.
    @PostMapping("/api/life")
    public Result play(@RequestBody List<Integer> path) {
        if (path.size() > EVENTS.size()) throw new ResponseStatusException(BAD_REQUEST);
        return replay(path, new int[]{45,70,45,20}, null);
    }

    record Journey(Integer seed, List<Integer> path) {}
    record Origin(String name, String town, String home, String season) {}
    record Life(Origin origin, Result game) {}

    static final List<Event> CHILDHOOD=List.of(
        new Event("비 오는 날의 첫 기억","빗물이 처마를 타고 똑똑 떨어진다. 현관에 작은 노란 장화가 놓여 있다.",
            new Option("웅덩이를 뛰어넘는다",0,8,0,1),
            new Option("친구와 종이배를 띄운다",0,0,8,1),
            new Option("빗소리를 그림으로 그린다",0,0,1,8)),
        new Event("축제까지 일주일","반 친구들이 마을 축제에서 작은 가게를 열기로 했다. 나는 뭘 맡을까?",
            new Option("용돈을 모아 재료를 산다",-4,0,4,6),
            new Option("손님을 부를 노래를 만든다",0,0,8,2),
            new Option("판매 장부를 쓴다",6,0,0,4)),
        new Event("방과 후 세 시간","집으로 가는 버스가 한동안 오지 않는다. 이제부터 이 시간을 어떻게 써 볼까?",
            new Option("운동장에서 달리기를 한다",0,10,1,0),
            new Option("가게 일을 돕고 돈을 모은다",12,-4,2,0),
            new Option("도서관에서 잡지를 읽는다",0,0,1,10)));

    @PostMapping("/api/seasons")
    public Life seasons(@RequestBody Journey request) {
        if(request.seed==null || request.path==null || request.path.size()>15)
            throw new ResponseStatusException(BAD_REQUEST);
        Random random=new Random(request.seed);
        int town=random.nextInt(4), home=random.nextInt(4);
        Origin origin=new Origin(
            List.of("윤슬","하람","지안","여울","하늘","단우","이든","다온","서우","시온","해솔","가온").get(random.nextInt(12)),
            List.of("갈대가 우거진 물안리","산길 끝 구름재","바닷바람 부는 솔개항","기찻길 옆 은하동").get(town),
            List.of("아침마다 빵 냄새가 나는 집","할머니와 함께 사는 작은 집","책이 천장까지 쌓인 집","늦게까지 불이 켜진 수선집").get(home),
            List.of("봄","여름","가을","겨울").get(random.nextInt(4)));
        int[] stats={25+random.nextInt(20),50+random.nextInt(14),25+random.nextInt(12),4+random.nextInt(8)};
        stats[town]+=5;
        stats[home]+=6;
        return new Life(origin,replay(request.path,stats,origin));
    }

    static Result replay(List<Integer> path, int[] stats, Origin origin) {
        int offset=origin==null?0:CHILDHOOD.size();
        List<String> log = new ArrayList<>();
        for (int turn=0; turn<EVENTS.size()+offset; turn++) {
            Event event = turn<offset ? CHILDHOOD.get(turn)
                : at(turn-offset, path.subList(offset,path.size()), stats[1]);
            if(origin!=null && (turn==3 || turn==8 || turn==13)){
                String memory=switch(turn){
                    case 3 -> List.of("장화를 신고 달리던 골목","종이배를 띄웠던 골목","빗소리를 그리던 풍경").get(path.get(0))+"이 눈에 선하다. ";
                    case 8 -> List.of("어릴 적 축제에서 재료를 고르던","축제에서 노래를 부르던","축제 장부를 함께 쓰던").get(path.get(1))+" 친구가 안부를 물어왔다. ";
                    default -> "오랜만에 돌아온 고향, "+origin.town+". ";
                };
                event=new Event(event.title,memory+event.story,event.options);
            }
            if(origin!=null && turn==9){
                Option[] options=event.options.clone();
                options[1]=switch(path.get(2)){
                    case 0 -> new Option("청소년 달리기 교실을 연다",12,8,12,3);
                    case 1 -> new Option("동네 가게의 운영을 돕는다",18,-2,10,6);
                    default -> new Option("도서관에서 글쓰기 수업을 연다",10,0,12,12);
                };
                event=new Event(event.title,event.story,options);
            }
            if (path.size()==turn) return new Result(stats, log, event, null);
            Integer id = path.get(turn);
            if (id==null || id<0 || id>=event.options.length) throw new ResponseStatusException(BAD_REQUEST);
            Option choice = event.options[id];
            if (stats[0]+choice.changes[0]<0) throw new ResponseStatusException(BAD_REQUEST);
            for(int j=0;j<4;j++) stats[j]=Math.clamp(stats[j]+choice.changes[j],0,100);
            log.add(choice.label);
        }
        return new Result(stats,log,null,ending(stats));
    }

    static Event at(int turn,List<Integer> path,int health) {
        Event base=EVENTS.get(turn);
        String story=base.story;
        var options=new ArrayList<>(Arrays.asList(base.options));
        if(turn==2) story=List.of("야간 수업에서 만난 짝꿍","기차 여행을 함께한 친구","주말에 함께 일한 선배").get(path.get(0))+"의 동업 제안이 왔다. 회사에서도 승진 기회가 생겼다.";
        if(turn==6 && path.get(2)==0){
            story="함께 연 가게가 단골들로 북적인다. 이제 다음 일을 정할 때다.";
            options.set(0,new Option("두 번째 가게를 연다",18,-10,6,15));
        }
        if(turn==7) story+=List.of(" 그때의 수업 노트가 아직 남아 있다."," 구겨진 기차표 두 장이 나왔다."," 첫 적금 통장에 빼곡한 숫자가 보인다.").get(path.get(0));
        if(turn==10 && path.get(4)==0){
            story="함께 책방을 지킨 이웃들이 빈집 수리비를 보태 줬다.";
            options.set(1,new Option("책방의 두 번째 공간을 연다",8,0,10,17));
        }
        if(health<25) options.add(new Option("일정을 비우고 푹 쉰다",0,30,0,0));
        return new Event(base.title,story,options.toArray(Option[]::new));
    }

    static String ending(int[] s) {
        if(Arrays.stream(s).min().orElseThrow()>=75) return "네 계절이 고른 삶";
        if(s[2]>=90 && s[3]>=90) return "마을의 선생님";
        if(s[0]>=90 && s[1]>=75) return "시간을 산 사람";
        int best=0;
        for(int i=1;i<4;i++) if(s[i]>s[best]) best=i;
        return List.of("든든한 살림꾼","호숫길 산책자","모두의 이웃","평생의 탐험가").get(best);
    }
}