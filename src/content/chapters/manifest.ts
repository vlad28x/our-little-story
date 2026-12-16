import type { ChapterId } from '../../engine/types';
export const chapters: {id:ChapterId;title:string;available:boolean;code?:string;motif:string}[] = [
  {id:1,title:'Случайная встреча',available:true,motif:'Началось с маленькой неловкости'},
  {id:2,title:'Свидание пошло не по плану',available:true,motif:'Дождь, зонтик и один странный кот'},
  {id:3,title:'Разговор под звёздами',available:true,motif:'Иногда можно просто помолчать'},
  {id:4,title:'Игровой вечер',available:true,code:'DIVAN-9R2K',motif:'Дома у Влада. Почти два геймпада'},
  {id:5,title:'А что, если это не конец?',available:true,motif:'Место для ещё одной встречи'},
  {id:6,title:'Пока светло',available:true,code:'VECHER-8F2N',motif:'Один аппарат на двоих и свет, который не стал ждать'},
  {id:7,title:'На шаг левее',available:true,motif:'Три работы, две находки и взгляд с другой стороны'},
  {id:8,title:'Половина кухни',available:true,code:'CHAI-5K9R',motif:'Ужин на двоих, новый план и несколько шагов рядом'},
  {id:9,title:'С крышей разберёмся',available:true,motif:'Её дворик, неожиданный дождь и крыша на двоих'},
  {id:10,title:'Два путешественника',available:true,code:'SVET-7P4L',motif:'Коробка дождалась. Доведём обоих до домика'},
];
export function checkCode(input:string) { return chapters.find(c=>c.code===input.trim().toUpperCase()); }
export function needsChapterCode(id: ChapterId, unlocked: readonly ChapterId[]) {
  return !unlocked.includes(id) && chapters.some(chapter => chapter.id === id && !!chapter.code);
}
export function chapterFromRoute(route:string):ChapterId|undefined{
  const value=Number(route.match(/^\/(?:play|result)\/(\d+)(?:\?|$)/)?.[1]);
  return chapters.some(c=>c.id===value)?value as ChapterId:undefined;
}
