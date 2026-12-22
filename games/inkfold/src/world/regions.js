// Names, levels and music of every place. The maps themselves are in src/story.
export const REGIONS = {
  isle: { name: ['잉크 섬', 'The Ink Isle'], sub: ['책 한 권이 통째로 펼쳐진 섬', 'A whole book lying open on the sea'], lv: 1, music: 'meadow', shards: 0 },
  prologue: { name: ['첫 장 언덕', 'First-Page Hill'], sub: ['이야기가 시작되는 곳', 'Where the story begins'], lv: 1, music: 'meadow', shards: 1, marks: { camp: ['언덕 위', 'Hilltop'] } },
  hub: { name: ['이음새 마을', 'Seam Village'], sub: ['책의 한가운데, 접히는 자리', 'The middle of the book, where it folds'], lv: 1, music: 'hub', shards: 1, marks: { plaza: ['우물 광장', 'Well plaza'] } },
  meadow: { name: ['바람 들판', 'Windy Meadow'], sub: ['바람이 책장을 넘기는 들', 'Where the wind turns pages'], lv: 3, music: 'meadow', shards: 3, marks: { gate: ['들판 어귀', 'Meadow gate'], hill: ['풍차 언덕', 'Windmill hill'] } },
  grove: { name: ['속삭임 숲', 'Whispering Grove'], sub: ['종이학들이 돌아오는 둥지', 'The nest the cranes return to'], lv: 5, music: 'grove', shards: 3, marks: { edge: ['숲 입구', 'Forest edge'], nest: ['둥지 앞', 'Before the nest'] } },
  grave: { name: ['잠든 글자 묘지', 'Graveyard of Sleeping Letters'], sub: ['다 읽은 글자가 쉬는 곳', 'Where letters rest once read'], lv: 8, music: 'grave', shards: 3, marks: { gate: ['묘지 문', 'Graveyard gate'], press: ['인쇄소', 'Print shop'] } },
  crypt: { name: ['지하 서고', 'The Buried Library'], sub: ['반납되지 않은 책들의 밤', 'The night of unreturned books'], lv: 10, music: 'crypt', shards: 3, marks: { hall: ['열람실', 'Reading room'], deep: ['깊은 서가', 'Deep stacks'] } },
  peak: { name: ['접힌 봉우리', 'The Folded Peak'], sub: ['꼭대기를 잃어버린 산', 'A mountain that lost its top'], lv: 14, music: 'peak', shards: 3, marks: { camp: ['등산로 야영지', 'Trail camp'], ridge: ['능선', 'The ridge'] } },
  cave: { name: ['얼음 뱃속', 'The Ice Belly'], sub: ['높이가 소화되는 동굴', 'A cave that digests heights'], lv: 16, music: 'cave', shards: 3, marks: { mouth: ['동굴 입구', 'Cave mouth'], deep: ['깊은 얼음', 'Deep ice'] } },
  gate: { name: ['납작성 앞길', 'Road to the Flat Castle'], sub: ['그림자도 눕는 길', 'Where even shadows lie down'], lv: 20, music: 'gate', shards: 3, marks: { road: ['무너진 길목', 'Broken road'], bridge: ['성문 앞', 'Before the gate'] } },
  castle: { name: ['납작성', 'The Flat Castle'], sub: ['높은 것을 금지한 성', 'The castle that forbids height'], lv: 22, music: 'castle', shards: 3, marks: { hall: ['알현실 복도', 'Audience corridor'], throne: ['왕좌 앞', 'Before the throne'] } },
  tower: { name: ['끝없는 책장', 'The Endless Bookcase'], sub: ['아직 쓰이지 않은 이야기들', 'Stories not yet written'], lv: 10, music: 'tower' },
};
