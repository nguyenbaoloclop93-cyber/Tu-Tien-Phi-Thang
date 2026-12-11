// The portrait tests still compare every prior byte around the reviewed combat
// display additions. The callers separately assert the new portrait is present.
export function beforeCombatExpansion(html,character){
 const stats=/<div class="fighter-stats"><span>Lực chiến <b>[^<]+<\/b><\/span><span>Công kích <b>[^<]+<\/b><\/span><span>Phòng ngự <b>[^<]+<\/b><\/span><\/div>/g;
 const projected=html.replace(stats,'');
 if(!character.battle)return projected;
 const previous='<p class="muted">Đột phá khả dụng sau khi kết thúc hoạt động đang bận.</p>';
 if(projected.includes(previous))return projected;
 return projected.replace(/<button class="btn amber" data-act="break" (?:disabled)?>([\s\S]*?<\/svg>)(?:Đột phá trong trận|Chưa đủ điều kiện)<\/button>/,
  '<button class="btn amber" data-act="break" disabled>$1Chờ kết thúc hoạt động</button>')
  .replace('<p class="muted">Đột phá giữ trận đang diễn ra. Sinh mệnh và linh lực hiện tại không được hồi đầy.</p>',previous);
}
