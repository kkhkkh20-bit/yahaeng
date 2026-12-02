// Purchased floor modules and existing furniture give each workplace a clear
// composition. Footprints, doors, patrols and interaction objects stay intact.
{
 const club=campaignStage('m2').officeArt;
 club.danceFloor='floorWine';
 club.floorZones=[...(club.floorZones||[]),
  {b:1,fl:1,x0:23,y0:5,x1:35,y1:11,art:'floorWine'},
  {b:0,fl:0,x0:3,y0:5,x1:11,y1:8,art:'floorCarpet'}
 ];
 club.furniture=[...(club.furniture||[]),
  ...[[24,7],[27,7],[30,7],[24,10],[27,10]].map(([x,y])=>({x,y,t:'desk2',fl:1,art:'tableGlass'})),
  {x:30,y:10,t:'desk2',fl:1,art:'deskLaptop'}
 ];
 club.decor.push({b:1,fl:0,u:.76,art:'displayGlass',w:42});
 const holding=campaignStage('m6').officeArt;
 holding.floorZones=[...(holding.floorZones||[]),
  {b:0,fl:0,x0:9,y0:4,x1:10,y1:11,art:'floorIvory'},
  {b:0,fl:1,x0:4,y0:4,x1:18,y1:4,art:'floorIvory'},
  {b:1,fl:0,x0:25,y0:4,x1:36,y1:8,art:'floorSlate'}
 ];
 holding.furniture=[...(holding.furniture||[]),
  ...[[5,6],[11,6],[8,9]].map(([x,y])=>({x,y,t:'desk2',fl:1,art:'deskFiles'}))
 ];
 const freight=campaignStage('m7').officeArt;
 freight.floorZones=[...(freight.floorZones||[]),
  {b:0,fl:0,x0:18,y0:5,x1:22,y1:7,art:'floorIvory'},
  {b:0,fl:0,x0:17,y0:11,x1:34,y1:11,art:'floorTile'},
  {b:1,fl:1,x0:26,y0:15,x1:34,y1:19,art:'floorCarpet'}
 ];
 freight.decor.push({b:0,fl:0,u:.76,art:'graph',w:42});
}
{
 // Smaller jobs keep their own arrival/reading areas, rather than borrowing
 // the club or prison composition. These are tile materials, never blockers.
 const zones={
  tB:[{b:1,fl:0,x0:15,y0:4,x1:23,y1:7,art:'floorTile'},{b:1,fl:1,x0:15,y0:4,x1:18,y1:12,art:'floorCarpet'}],
  p0:[{b:0,fl:0,x0:19,y0:13,x1:29,y1:14,art:'floorTile'},{b:0,fl:1,x0:19,y0:4,x1:23,y1:14,art:'floorCarpet'}],
  e2:[{b:1,fl:0,x0:19,y0:12,x1:30,y1:14,art:'floorTile'},{b:1,fl:1,x0:19,y0:5,x1:22,y1:14,art:'floorCarpet'},{b:1,fl:2,x0:25,y0:5,x1:30,y1:14,art:'floorParquet'}],
  m4:[{b:2,fl:0,x0:23,y0:3,x1:31,y1:9,art:'floorIvory'},{b:3,fl:1,x0:35,y0:6,x1:40,y1:9,art:'floorOak'}],
  m5:[{b:0,fl:0,x0:18,y0:3,x1:21,y1:9,art:'floorTile'},{b:0,fl:1,x0:13,y0:3,x1:16,y1:9,art:'floorSlate'}],
  n1:[{b:0,fl:0,x0:19,y0:8,x1:23,y1:12,art:'floorOak'},{b:0,fl:1,x0:24,y0:8,x1:30,y1:12,art:'floorCarpet'}]
 };
 for(const[id,rows]of Object.entries(zones)){
  const a=campaignStage(id).officeArt;a.floorZones=[...(a.floorZones||[]),...rows];
 }
}
