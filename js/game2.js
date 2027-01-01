    function openCharacterModal(){const modal = document.getElementById('character-modal');const content = document.getElementById('character-modal-content');const originalPanel = document.getElementById('original-left-panel');if(!originalPanel){console.error('找不到原始面板');return;}
        const characterInfo = originalPanel.querySelector('div[style*="角色資訊"]') || 
                            originalPanel.querySelectorAll('div[style*="background:rgba(255,215,0"]')[0];const resources = originalPanel.querySelector('.resources');const buffs = originalPanel.querySelector('#buffs-container');content.innerHTML = '';if(characterInfo){const clonedInfo = characterInfo.cloneNode(true);content.appendChild(clonedInfo);const titleId = gameState.titles?.equippedSlots?.[0] || null;if(titleId){const title = TITLES_DATA[titleId];if(title && title.bonus){const titleNameElem = clonedInfo.querySelector('#current-title-name');if(titleNameElem){const bonusTexts = [];if(title.bonus.atk) bonusTexts.push(`攻擊力+${title.bonus.atk}%`);if(title.bonus.def) bonusTexts.push(`防禦力+${title.bonus.def}%`);if(title.bonus.hp) bonusTexts.push(`生命值+${title.bonus.hp}%`);if(title.bonus.crit) bonusTexts.push(`暴擊率+${title.bonus.crit}%`);if(title.bonus.critDmg) bonusTexts.push(`暴擊傷害+${title.bonus.critDmg}%`);if(title.bonus.dodge) bonusTexts.push(`閃避+${title.bonus.dodge}%`);if(title.bonus.accuracy) bonusTexts.push(`命中+${title.bonus.accuracy}%`);if(title.bonus.ignoreDefense) bonusTexts.push(`無視防禦+${title.bonus.ignoreDefense}%`);if(title.bonus.lifeSteal) bonusTexts.push(`生命偷取+${title.bonus.lifeSteal}%`);if(title.bonus.dmgRed) bonusTexts.push(`傷害減免+${title.bonus.dmgRed}%`);if(title.bonus.goldBonus) bonusTexts.push(`金幣加成+${title.bonus.goldBonus}%`);if(title.bonus.expBonus) bonusTexts.push(`歷練加成+${title.bonus.expBonus}%`);const bonusSpan = document.createElement('span');bonusSpan.style.cssText = 'font-size:0.75rem;color:#4EA5FF;font-weight:normal;margin-left:8px;';bonusSpan.textContent = `(${bonusTexts.join(',')})`;titleNameElem.appendChild(bonusSpan);}}}}
        const bars = originalPanel.querySelectorAll('div[style*="margin-bottom:12px"]');bars.forEach(bar => {if(bar.textContent.includes('氣血') || bar.textContent.includes('體力') || bar.textContent.includes('歷練')){content.appendChild(bar.cloneNode(true));}});
        
        // 加入歷練條
        const expBarDiv = document.createElement('div');
        expBarDiv.style.cssText = 'margin-bottom:12px;';
        const currentExp = gameState.player.exp || 0;
        const expToNext = gameState.player.expToNext || 100;
        const expPercent = Math.min(100, (currentExp / expToNext) * 100);
        expBarDiv.innerHTML = `
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:5px;">
                <span style="color:#4EA5FF;font-size:0.9rem;font-weight:600;">⭐ 歷練</span>
                <span style="color:#e0e6ff;font-size:0.85rem;font-weight:500;">${currentExp} / ${expToNext}</span>
            </div>
            <div style="width:100%;height:20px;background:rgba(0,0,0,0.5);border-radius:10px;overflow:hidden;border:2px solid rgba(78,165,255,0.4);">
                <div style="height:100%;background:linear-gradient(90deg,#4EA5FF 0%,#00f2fe 100%);width:${expPercent}%;transition:width 0.5s ease;"></div>
            </div>
        `;
        content.appendChild(expBarDiv);
        
        if(resources){content.appendChild(resources.cloneNode(true));}
        if(buffs && buffs.style.display !== 'none'){content.appendChild(buffs.cloneNode(true));}
        modal.style.display = 'block';}
    function openStatsModal(){
        const modal = document.getElementById('stats-modal');
        const content = document.getElementById('stats-modal-content');
        
        // 直接從 gameState 讀取最新數據
        const player = gameState.player;
        
        // 計算各項屬性
        const atk = Math.floor(Number(player.atk) || 0);
        const def = Math.floor(Number(player.def) || 0);
        const maxHp = Math.floor(Number(player.maxHp) || 0);
        const speed = Math.floor(Number(player.speed) || 100);
        const comboRate = Number(player.comboRate || 0).toFixed(1);
        const crit = Math.floor(Number(player.crit) || 0);
        const critDmg = Math.floor(Number(player.critDmg) || 150);
        const dmgRed = Math.floor(Number(player.dmgRed) || 0);
        const lifeSteal = Math.floor(Number(player.lifeSteal) || 0);
        const armorPen = Math.floor(Number(player.armorPen) || 0);
        const bossDmg = Math.floor(Number(player.bossDmg) || 0);
        const monsterDmg = Math.floor(Number(player.monsterDmg) || 0);
        const eliteDmg = Math.floor(Number(player.eliteDmg) || 0);
        const regionDmg = Math.floor(Number(player.regionDmg) || 0);
        const hpRegen = Math.floor(Number(player.hpRegen) || 0);
        const expBonus = Math.floor(Number(player.expBonus) || 0);
        const luck = Math.floor(Number(player.luck) || 0);
        const goldBonus = Math.floor(Number(player.goldBonus) || 0);
        const dodge = Math.floor(Number(player.dodge) || 0);
        const accuracy = Math.floor(Number(player.accuracy) || 0);
        const ignoreDefense = Math.floor(Number(player.ignoreDefense) || 0);
        const setBonus = Math.floor(Number(player.setBonus) || 0);
        const cardBonus = Math.floor(Number(player.cardBonus) || 0);
        const shield = Math.floor(Number(player.shield) || 0);
        const formatPercent = value => String(Number((Number(value) || 0).toFixed(1)));
        const blockChance = formatPercent(player.blockChance);
        const blockReduction = formatPercent(player.blockReduction);
        const dotDamageReduction = formatPercent(player.dotDamageReduction);
        const consecutiveHitReduction = formatPercent(player.consecutiveHitReduction);
        const critDamageReduction = formatPercent(player.critDamageReduction);
        const poisonDamageReduction = formatPercent(player.poisonDamageReduction);
        const debuffResistance = formatPercent(player.debuffResistance);
        const executeResistance = formatPercent(player.executeResistance);
        const lifeStealResistance = formatPercent(player.lifeStealResistance);
        const healingReceivedBonus = formatPercent(player.healingReceivedBonus);
        const positiveEffectDurationBonus = formatPercent(player.positiveEffectDurationBonus);
        
        // 屬性上限
        const critMax = 50;
        const critDmgMax = 300;
        const dmgRedMax = 60;
        const lifeStealMax = 30;
        const armorPenMax = 40;
        const bossDmgMax = 50;
        const hpRegenMax = 8;
        const expBonusMax = 100;
        const goldBonusMax = 200;
        
        // 建立完整的屬性表 HTML
        content.innerHTML = `
            <div style="max-height:70vh;overflow-y:auto;padding-right:10px;">
                <!-- 核心戰鬥屬性 -->
                <div style="margin-bottom:20px;">
                    <h3 style="color:#ffd700;font-size:1.1rem;margin:0 0 12px 0;padding-bottom:8px;border-bottom:2px solid rgba(255,215,0,0.3);">⚔️ 核心戰鬥屬性</h3>
                    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;">
                        <div style="background:rgba(255,107,107,0.1);padding:10px;border-radius:6px;border:1px solid rgba(255,107,107,0.3);">
                            <div style="color:#888;font-size:0.75rem;margin-bottom:3px;">⚔️ 攻擊力</div>
                            <div style="color:#ff6b6b;font-weight:bold;font-size:1.1rem;">${atk}</div>
                        </div>
                        <div style="background:rgba(78,165,255,0.1);padding:10px;border-radius:6px;border:1px solid rgba(78,165,255,0.3);">
                            <div style="color:#888;font-size:0.75rem;margin-bottom:3px;">🛡️ 防禦力</div>
                            <div style="color:#4EA5FF;font-weight:bold;font-size:1.1rem;">${def}</div>
                        </div>
                        <div style="background:rgba(244,67,54,0.1);padding:10px;border-radius:6px;border:1px solid rgba(244,67,54,0.3);">
                            <div style="color:#888;font-size:0.75rem;margin-bottom:3px;">❤️ 最大生命</div>
                            <div style="color:#F44336;font-weight:bold;font-size:1.1rem;">${maxHp}</div>
                        </div>
                        <div style="background:rgba(116,192,252,0.1);padding:10px;border-radius:6px;border:1px solid rgba(116,192,252,0.3);">
                            <div style="color:#888;font-size:0.75rem;margin-bottom:3px;">⚡ 速度</div>
                            <div style="color:#74c0fc;font-weight:bold;font-size:1.1rem;">${speed}</div>
                        </div>
                        <div style="background:rgba(255,169,77,0.1);padding:10px;border-radius:6px;border:1px solid rgba(255,169,77,0.3);">
                            <div style="color:#888;font-size:0.75rem;margin-bottom:3px;">⚔️ 連擊率</div>
                            <div style="color:#ffa94d;font-weight:bold;font-size:1.1rem;">${comboRate}% <span style="color:#666;font-size:0.7rem;font-weight:normal;">(上限:35%)</span></div>
                        </div>
                    </div>
                </div>
                
                <!-- 暴擊系統 -->
                <div style="margin-bottom:20px;">
                    <h3 style="color:#ffd700;font-size:1.1rem;margin:0 0 12px 0;padding-bottom:8px;border-bottom:2px solid rgba(255,215,0,0.3);">💥 暴擊系統</h3>
                    <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:10px;">
                        <div style="background:rgba(255,215,0,0.1);padding:10px;border-radius:6px;border:1px solid rgba(255,215,0,0.3);">
                            <div style="color:#888;font-size:0.75rem;margin-bottom:3px;">💥 暴擊率</div>
                            <div style="color:#ffd700;font-weight:bold;font-size:1.1rem;">${crit}% <span style="color:#666;font-size:0.7rem;font-weight:normal;">(上限:${critMax}%)</span></div>
                        </div>
                        <div style="background:rgba(255,152,0,0.1);padding:10px;border-radius:6px;border:1px solid rgba(255,152,0,0.3);">
                            <div style="color:#888;font-size:0.75rem;margin-bottom:3px;">⚡ 暴擊傷害</div>
                            <div style="color:#FF9800;font-weight:bold;font-size:1.1rem;">${critDmg}% <span style="color:#666;font-size:0.7rem;font-weight:normal;">(上限:${critDmgMax}%)</span></div>
                        </div>
                    </div>
                </div>
                
                <!-- 傷害相關 -->
                <div style="margin-bottom:20px;">
                    <h3 style="color:#ffd700;font-size:1.1rem;margin:0 0 12px 0;padding-bottom:8px;border-bottom:2px solid rgba(255,215,0,0.3);">🗡️ 傷害相關</h3>
                    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;">
                        <div style="background:rgba(156,39,176,0.1);padding:10px;border-radius:6px;border:1px solid rgba(156,39,176,0.3);">
                            <div style="color:#888;font-size:0.75rem;margin-bottom:3px;">⚔️ 無視防禦</div>
                            <div style="color:#9C27B0;font-weight:bold;font-size:1.1rem;">${armorPen}% <span style="color:#666;font-size:0.7rem;font-weight:normal;">(上限:${armorPenMax}%)</span></div>
                        </div>
                        <div style="background:rgba(233,30,99,0.1);padding:10px;border-radius:6px;border:1px solid rgba(233,30,99,0.3);">
                            <div style="color:#888;font-size:0.75rem;margin-bottom:3px;">👑 對魔尊傷害</div>
                            <div style="color:#E91E63;font-weight:bold;font-size:1.1rem;">${bossDmg}% <span style="color:#666;font-size:0.7rem;font-weight:normal;">(上限:${bossDmgMax}%)</span></div>
                        </div>
                        <div style="background:rgba(156,39,176,0.1);padding:10px;border-radius:6px;border:1px solid rgba(156,39,176,0.3);">
                            <div style="color:#888;font-size:0.75rem;margin-bottom:3px;">👾 對妖魔傷害</div>
                            <div style="color:#9C27B0;font-weight:bold;font-size:1.1rem;">${monsterDmg}%</div>
                        </div>
                        <div style="background:rgba(156,39,176,0.1);padding:10px;border-radius:6px;border:1px solid rgba(156,39,176,0.3);">
                            <div style="color:#888;font-size:0.75rem;margin-bottom:3px;">⭐ 對妖王傷害</div>
                            <div style="color:#9C27B0;font-weight:bold;font-size:1.1rem;">${eliteDmg}%</div>
                        </div>
                        <div style="background:rgba(156,39,176,0.1);padding:10px;border-radius:6px;border:1px solid rgba(156,39,176,0.3);">
                            <div style="color:#888;font-size:0.75rem;margin-bottom:3px;">🗺️ 區域傷害</div>
                            <div style="color:#9C27B0;font-weight:bold;font-size:1.1rem;">${regionDmg}%</div>
                        </div>
                        <div style="background:rgba(96,125,139,0.1);padding:10px;border-radius:6px;border:1px solid rgba(96,125,139,0.3);">
                            <div style="color:#888;font-size:0.75rem;margin-bottom:3px;">⚔️ 無視防禦(隨從)</div>
                            <div style="color:#607D8B;font-weight:bold;font-size:1.1rem;">${ignoreDefense}%</div>
                        </div>
                    </div>
                </div>
                
                <!-- 生存與回復 -->
                <div style="margin-bottom:20px;">
                    <h3 style="color:#ffd700;font-size:1.1rem;margin:0 0 12px 0;padding-bottom:8px;border-bottom:2px solid rgba(255,215,0,0.3);">💚 生存與回復</h3>
                    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;">
                        <div style="background:rgba(0,255,136,0.1);padding:10px;border-radius:6px;border:1px solid rgba(0,255,136,0.3);">
                            <div style="color:#888;font-size:0.75rem;margin-bottom:3px;">🛡️ 減傷</div>
                            <div style="color:#00ff88;font-weight:bold;font-size:1.1rem;">${dmgRed}% <span style="color:#666;font-size:0.7rem;font-weight:normal;">(上限:${dmgRedMax}%)</span></div>
                        </div>
                        <div style="background:rgba(244,67,54,0.1);padding:10px;border-radius:6px;border:1px solid rgba(244,67,54,0.3);">
                            <div style="color:#888;font-size:0.75rem;margin-bottom:3px;">🩸 吸血</div>
                            <div style="color:#F44336;font-weight:bold;font-size:1.1rem;">${lifeSteal}% <span style="color:#666;font-size:0.7rem;font-weight:normal;">(上限:${lifeStealMax}%)</span></div>
                        </div>
                        <div style="background:rgba(76,175,80,0.1);padding:10px;border-radius:6px;border:1px solid rgba(76,175,80,0.3);">
                            <div style="color:#888;font-size:0.75rem;margin-bottom:3px;">💚 生命回復</div>
                            <div style="color:#4CAF50;font-weight:bold;font-size:1.1rem;">${hpRegen}% <span style="color:#666;font-size:0.7rem;font-weight:normal;">(上限:${hpRegenMax}%)</span></div>
                        </div>
                        <div style="background:rgba(78,165,255,0.1);padding:10px;border-radius:6px;border:1px solid rgba(78,165,255,0.3);">
                            <div style="color:#888;font-size:0.75rem;margin-bottom:3px;">🛡️ 護盾</div>
                            <div style="color:#4EA5FF;font-weight:bold;font-size:1.1rem;">${shield}</div>
                        </div>
                    </div>
                </div>
                
                <!-- 閃避與命中 -->
                <div style="margin-bottom:20px;">
                    <h3 style="color:#ffd700;font-size:1.1rem;margin:0 0 12px 0;padding-bottom:8px;border-bottom:2px solid rgba(255,215,0,0.3);">🎯 閃避與命中</h3>
                    <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:10px;">
                        <div style="background:rgba(96,125,139,0.1);padding:10px;border-radius:6px;border:1px solid rgba(96,125,139,0.3);">
                            <div style="color:#888;font-size:0.75rem;margin-bottom:3px;">💨 閃避</div>
                            <div style="color:#607D8B;font-weight:bold;font-size:1.1rem;">${dodge}%</div>
                        </div>
                        <div style="background:rgba(121,85,72,0.1);padding:10px;border-radius:6px;border:1px solid rgba(121,85,72,0.3);">
                            <div style="color:#888;font-size:0.75rem;margin-bottom:3px;">🎯 命中</div>
                            <div style="color:#795548;font-weight:bold;font-size:1.1rem;">${accuracy}%</div>
                        </div>
                    </div>
                </div>

                <!-- 裝備元素加成 -->
                <div style="margin-bottom:20px;">
                    <h3 style="color:#ffd700;font-size:1.1rem;margin:0 0 12px 0;padding-bottom:8px;border-bottom:2px solid rgba(255,215,0,0.3);">🔮 裝備元素加成</h3>
                    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;">
                        <div style="background:rgba(213,169,78,0.1);padding:10px;border-radius:6px;border:1px solid rgba(213,169,78,0.3);"><div style="color:#888;font-size:0.75rem;margin-bottom:3px;">🛡️ 格擋率</div><div style="color:#d5a94e;font-weight:bold;font-size:1.1rem;">${blockChance}%</div></div>
                        <div style="background:rgba(213,169,78,0.1);padding:10px;border-radius:6px;border:1px solid rgba(213,169,78,0.3);"><div style="color:#888;font-size:0.75rem;margin-bottom:3px;">🛡️ 格擋減傷</div><div style="color:#d5a94e;font-weight:bold;font-size:1.1rem;">${blockReduction}%</div></div>
                        <div style="background:rgba(255,107,107,0.1);padding:10px;border-radius:6px;border:1px solid rgba(255,107,107,0.3);"><div style="color:#888;font-size:0.75rem;margin-bottom:3px;">🔥 持續傷害減免</div><div style="color:#ff6b6b;font-weight:bold;font-size:1.1rem;">${dotDamageReduction}%</div></div>
                        <div style="background:rgba(116,192,252,0.1);padding:10px;border-radius:6px;border:1px solid rgba(116,192,252,0.3);"><div style="color:#888;font-size:0.75rem;margin-bottom:3px;">❄️ 連續受擊減傷</div><div style="color:#74c0fc;font-weight:bold;font-size:1.1rem;">${consecutiveHitReduction}%</div></div>
                        <div style="background:rgba(255,215,0,0.1);padding:10px;border-radius:6px;border:1px solid rgba(255,215,0,0.3);"><div style="color:#888;font-size:0.75rem;margin-bottom:3px;">⚡ 暴擊傷害減免</div><div style="color:#ffd700;font-weight:bold;font-size:1.1rem;">${critDamageReduction}%</div></div>
                        <div style="background:rgba(76,175,80,0.1);padding:10px;border-radius:6px;border:1px solid rgba(76,175,80,0.3);"><div style="color:#888;font-size:0.75rem;margin-bottom:3px;">☠️ 毒素傷害減免</div><div style="color:#4caf50;font-weight:bold;font-size:1.1rem;">${poisonDamageReduction}%</div></div>
                        <div style="background:rgba(156,39,176,0.1);padding:10px;border-radius:6px;border:1px solid rgba(156,39,176,0.3);"><div style="color:#888;font-size:0.75rem;margin-bottom:3px;">🌀 減益抗性</div><div style="color:#ab72d8;font-weight:bold;font-size:1.1rem;">${debuffResistance}%</div></div>
                        <div style="background:rgba(121,85,72,0.1);padding:10px;border-radius:6px;border:1px solid rgba(121,85,72,0.3);"><div style="color:#888;font-size:0.75rem;margin-bottom:3px;">🗡️ 斬殺抗性</div><div style="color:#9b6b5b;font-weight:bold;font-size:1.1rem;">${executeResistance}%</div></div>
                        <div style="background:rgba(121,85,72,0.1);padding:10px;border-radius:6px;border:1px solid rgba(121,85,72,0.3);"><div style="color:#888;font-size:0.75rem;margin-bottom:3px;">🩸 吸血抗性</div><div style="color:#9b6b5b;font-weight:bold;font-size:1.1rem;">${lifeStealResistance}%</div></div>
                        <div style="background:rgba(255,235,59,0.1);padding:10px;border-radius:6px;border:1px solid rgba(255,235,59,0.3);"><div style="color:#888;font-size:0.75rem;margin-bottom:3px;">✨ 受到治療加成</div><div style="color:#ffeb3b;font-weight:bold;font-size:1.1rem;">${healingReceivedBonus}%</div></div>
                        <div style="background:rgba(255,235,59,0.1);padding:10px;border-radius:6px;border:1px solid rgba(255,235,59,0.3);"><div style="color:#888;font-size:0.75rem;margin-bottom:3px;">⏳ 正面效果持續加成</div><div style="color:#ffeb3b;font-weight:bold;font-size:1.1rem;">${positiveEffectDurationBonus}%</div></div>
                    </div>
                </div>
                
                <!-- 特殊加成 -->
                <div style="margin-bottom:20px;">
                    <h3 style="color:#ffd700;font-size:1.1rem;margin:0 0 12px 0;padding-bottom:8px;border-bottom:2px solid rgba(255,215,0,0.3);">✨ 特殊加成</h3>
                    <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:10px;">
                        <div style="background:rgba(0,188,212,0.1);padding:10px;border-radius:6px;border:1px solid rgba(0,188,212,0.3);">
                            <div style="color:#888;font-size:0.75rem;margin-bottom:3px;">📦 套裝加成</div>
                            <div style="color:#00BCD4;font-weight:bold;font-size:1.1rem;">${setBonus}%</div>
                        </div>
                        <div style="background:rgba(156,39,176,0.1);padding:10px;border-radius:6px;border:1px solid rgba(156,39,176,0.3);">
                            <div style="color:#888;font-size:0.75rem;margin-bottom:3px;">🎴 卡牌加成</div>
                            <div style="color:#9C27B0;font-weight:bold;font-size:1.1rem;">${cardBonus}%</div>
                        </div>
                    </div>
                </div>
                
                <!-- 資源與收益 -->
                <div style="margin-bottom:20px;">
                    <h3 style="color:#ffd700;font-size:1.1rem;margin:0 0 12px 0;padding-bottom:8px;border-bottom:2px solid rgba(255,215,0,0.3);">💰 資源與收益</h3>
                    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;">
                        <div style="background:rgba(255,193,7,0.1);padding:10px;border-radius:6px;border:1px solid rgba(255,193,7,0.3);">
                            <div style="color:#888;font-size:0.75rem;margin-bottom:3px;">💰 金幣加成</div>
                            <div style="color:#FFC107;font-weight:bold;font-size:1.1rem;">${goldBonus}% <span style="color:#666;font-size:0.7rem;font-weight:normal;">(上限:${goldBonusMax}%)</span></div>
                        </div>
                        <div style="background:rgba(103,58,183,0.1);padding:10px;border-radius:6px;border:1px solid rgba(103,58,183,0.3);">
                            <div style="color:#888;font-size:0.75rem;margin-bottom:3px;">⭐ 歷練加成</div>
                            <div style="color:#673AB7;font-weight:bold;font-size:1.1rem;">${expBonus}% <span style="color:#666;font-size:0.7rem;font-weight:normal;">(上限:${expBonusMax}%)</span></div>
                        </div>
                        <div style="background:rgba(0,188,212,0.1);padding:10px;border-radius:6px;border:1px solid rgba(0,188,212,0.3);">
                            <div style="color:#888;font-size:0.75rem;margin-bottom:3px;">🍀 幸運值</div>
                            <div style="color:#00BCD4;font-weight:bold;font-size:1.1rem;">${luck}%</div>
                        </div>
                    </div>
                </div>
                
                <!-- 基礎資訊 -->
                <div style="margin-top:20px;padding:15px;background:rgba(255,215,0,0.05);border-radius:10px;border:1px solid rgba(255,215,0,0.2);">
                    <h4 style="color:#ffd700;margin:0 0 10px 0;font-size:0.95rem;">📊 基礎資訊</h4>
                    <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px;font-size:0.85rem;">
                        <div><span style="color:#888;">❤️ 當前氣血：</span><span style="color:#ff6b6b;">${Math.floor(player.hp || 0)}/${maxHp}</span></div>
                        <div><span style="color:#888;">⚡ 當前體力：</span><span style="color:#4EA5FF;">${player.ap || 0}/${player.maxAp || 20}</span></div>
                        <div><span style="color:#888;">🎒 背包容量：</span><span style="color:#ffd700;">${gameState.inventory?.length || 0}/${gameState.maxInventory || 50}</span></div>
                        <div><span style="color:#888;">🔄 迭代次數：</span><span style="color:#E91E63;">${gameState.iteration?.count || 0}</span></div>
                        <div><span style="color:#888;">📈 角色等級：</span><span style="color:#4EA5FF;">${player.level || 1}</span></div>
                        <div><span style="color:#888;">⚔️ 職業：</span><span style="color:#ffd700;">${player.class || '無'}</span></div>
                    </div>
                </div>
            </div>
        `;
        
        const statsRoot = content.firstElementChild;
        if(statsRoot){
            statsRoot.classList.add('stats-list-view');
            Array.from(statsRoot.children).forEach(section => {
                const heading = section.querySelector(':scope > h3');
                const list = section.querySelector(':scope > div');
                if(!heading || !list) return;
                section.classList.add('stats-list-section');
                list.classList.add('stats-list-group');
                Array.from(list.children).forEach(row => {
                    row.classList.add('stats-list-row');
                    if(row.children[0]) row.children[0].classList.add('stats-list-label');
                    if(row.children[1]) row.children[1].classList.add('stats-list-value');
                });
            });
            const summary = statsRoot.lastElementChild;
            if(summary && summary.querySelector('h4')) summary.classList.add('stats-list-summary');
        }
        modal.style.display = 'block';
    }
    function openEquipmentDisplayModal(){const modal = document.getElementById('equipment-display-modal');const content = document.getElementById('equipment-display-modal-content');const originalPanel = document.getElementById('original-left-panel');if(!originalPanel){console.error('找不到原始面板');return;}
        const headers = originalPanel.querySelectorAll('h2');let equipHeader = null;let equipElements = [];for(let header of headers){if(header.textContent.includes('🎲 裝備')){equipHeader = header;let next = header.nextElementSibling;while(next && next.tagName !== 'H2'){equipElements.push(next);next = next.nextElementSibling;}
                break;}}
        content.innerHTML = '';if(equipHeader){content.appendChild(equipHeader.cloneNode(true));}
        equipElements.forEach(elem => {content.appendChild(elem.cloneNode(true));});modal.style.display = 'block';}
    function openCompanionDisplayModal(){const modal = document.getElementById('companion-display-modal');const content = document.getElementById('companion-display-modal-content');const activeCompanion = gameState.companions.active;content.innerHTML = '';const titleDiv = document.createElement('div');titleDiv.style.cssText = 'margin-bottom:15px;';titleDiv.innerHTML = '<h3 style="color:#ffd700;margin:0;">🐾 隨從</h3>';content.appendChild(titleDiv);const setInfo = getZodiacSetInfo(activeCompanion);const setEffectDiv = document.createElement('div');setEffectDiv.style.cssText = 'background:rgba(0,255,136,0.08);padding:12px;border-radius:8px;border:1px solid rgba(0,255,136,0.3);margin-bottom:15px;';let setEffectHtml = '<div style="color:#00ff88;font-weight:bold;margin-bottom:8px;">目前套裝效果：';if(setInfo.setBonus){const zodiacName = activeCompanion && ZODIAC_COMPANIONS[activeCompanion] ? ZODIAC_COMPANIONS[activeCompanion].name :'未知';setEffectHtml += `<span style="color:#ffd700;">${setInfo.setBonus.name}(${setInfo.equippedCount}/3)</span></div>`;setEffectHtml += '<div style="color:#c0c0c0;font-size:0.9rem;margin-top:5px;">';setEffectHtml += setInfo.setBonus.description;setEffectHtml += '</div>';} else {setEffectHtml += '<span style="color:#888;">無</span></div>';}
        setEffectDiv.innerHTML = setEffectHtml;content.appendChild(setEffectDiv);const specialEffectDiv = document.createElement('div');specialEffectDiv.style.cssText = 'background:rgba(255,215,0,0.08);padding:12px;border-radius:8px;border:1px solid rgba(255,215,0,0.3);margin-bottom:15px;';let specialEffectHtml = '<div style="color:#ffd700;font-weight:bold;margin-bottom:8px;">+ 自前裝備特殊效果：</div>';const equippedItems = [];if(activeCompanion && gameState.companions.equipment && gameState.companions.equipment[activeCompanion]){const slots = ['weapon','armor','accessory'];slots.forEach(slot => {const itemId = gameState.companions.equipment[activeCompanion][slot];if(itemId && ZODIAC_EQUIPMENT[itemId]){equippedItems.push(ZODIAC_EQUIPMENT[itemId]);}});}
        if(equippedItems.length > 0){let hasSpecial = false;equippedItems.forEach(item => {if(item.special){specialEffectHtml += `<div style="color:#ff9a56;font-size:0.85rem;">${item.name}:${item.special}</div>`;hasSpecial = true;}});if(!hasSpecial){specialEffectHtml += '<div style="color:#888;font-size:0.85rem;">無特殊效果</div>';}} else {specialEffectHtml += '<div style="color:#888;font-size:0.85rem;">無裝備特殊效果</div>';}
        specialEffectDiv.innerHTML = specialEffectHtml;content.appendChild(specialEffectDiv);const slotsDiv = document.createElement('div');slotsDiv.style.cssText = 'display:grid;grid-template-columns:repeat(2,1fr);gap:15px;';const companionSlot = createZodiacSlot('🦄 當前生肖',activeCompanion,'companion');slotsDiv.appendChild(companionSlot);const slotConfigs = [
            {icon:'⚔️',name:'武器',slot:'weapon'},{icon:'🛡️',name:'護甲',slot:'armor'},{icon:'💍',name:'飾品',slot:'accessory'}
        ];slotConfigs.forEach(config => {const itemId =(activeCompanion && gameState.companions.equipment && gameState.companions.equipment[activeCompanion]) 
                ? gameState.companions.equipment[activeCompanion][config.slot] 
                :null;const item = itemId ? ZODIAC_EQUIPMENT[itemId] :null;const slotDiv = createZodiacSlot(`${config.icon} ${config.name}`,item,config.slot);slotsDiv.appendChild(slotDiv);});content.appendChild(slotsDiv);modal.style.display = 'block';}
    function createZodiacSlot(title,item,slotType){const slotDiv = document.createElement('div');slotDiv.style.cssText = 'padding:15px;background:rgba(255,255,255,0.05);border:2px dashed rgba(255,255,255,0.2);border-radius:8px;';let slotHtml = `<div style="color:#ffd700;font-size:0.9rem;font-weight:bold;margin-bottom:8px;text-align:center;">${title}</div>`;if(slotType === 'companion'){if(item && ZODIAC_COMPANIONS[item]){const companion = ZODIAC_COMPANIONS[item];slotHtml += `<div style="text-align:center;font-size:2rem;margin-bottom:5px;">${companion.icon}</div>`;slotHtml += `<div style="color:#fff;font-weight:bold;text-align:center;">${companion.name}</div>`;slotHtml += `<div style="color:#888;font-size:0.8rem;text-align:center;margin-top:3px;">${companion.description}</div>`;} else {slotHtml += '<div style="color:#888;text-align:center;padding:20px 0;">空</div>';}} else {if(item){const level = gameState.companions.zodiacEquipment && gameState.companions.zodiacEquipment[item.id] 
                    ? gameState.companions.zodiacEquipment[item.id].level || 1 
                    :1;const rarityColor = getRarityColor(item.rarity);slotHtml += `<div style="color:${rarityColor};font-weight:bold;text-align:center;">${item.name} +${level}</div>`;const multiplier = 1 +(level - 1) * 0.1;slotHtml += '<div style="font-size:0.8rem;color:#c0c0c0;margin-top:5px;">';if(item.effects){if(item.effects.atk) slotHtml += `攻擊率 +${(item.effects.atk * multiplier * 100).toFixed(1)}%<br>`;if(item.effects.def) slotHtml += `防禦率 +${(item.effects.def * multiplier * 100).toFixed(1)}%<br>`;if(item.effects.hp) slotHtml += `生命率 +${(item.effects.hp * multiplier * 100).toFixed(1)}%<br>`;if(item.effects.crit) slotHtml += `暴擊率 +${(item.effects.crit * multiplier * 100).toFixed(1)}%<br>`;if(item.effects.critDamage) slotHtml += `暴傷 +${(item.effects.critDamage * multiplier * 100).toFixed(1)}%<br>`;if(item.effects.damageReduction) slotHtml += `減傷 +${(item.effects.damageReduction * multiplier * 100).toFixed(1)}%<br>`;if(item.effects.lifesteal) slotHtml += `吸血 +${(item.effects.lifesteal * multiplier * 100).toFixed(1)}%<br>`;if(item.effects.dodge) slotHtml += `閃避 +${(item.effects.dodge * multiplier * 100).toFixed(1)}%<br>`;if(item.effects.accuracy) slotHtml += `命中 +${(item.effects.accuracy * multiplier * 100).toFixed(1)}%<br>`;if(item.effects.goldBonus) slotHtml += `金幣獲取 +${(item.effects.goldBonus * multiplier * 100).toFixed(1)}%<br>`;if(item.effects.expBonus) slotHtml += `歷練獲取 +${(item.effects.expBonus * multiplier * 100).toFixed(1)}%`;}
                slotHtml += '</div>';} else {slotHtml += '<div style="color:#888;text-align:center;padding:20px 0;">空</div>';}}
        slotDiv.innerHTML = slotHtml;return slotDiv;}
    function openCardDisplayModal(){const modal = document.getElementById('card-display-modal');const content = document.getElementById('card-display-modal-content');const originalPanel = document.getElementById('original-left-panel');if(!originalPanel){console.error('找不到原始面板');return;}
        const headers = originalPanel.querySelectorAll('h2');let cardHeader = null;let cardDisplay = null;for(let header of headers){if(header.textContent.includes('🎴 卡牌')){cardHeader = header;cardDisplay = header.nextElementSibling;break;}}
        content.innerHTML = '';if(cardHeader){content.appendChild(cardHeader.cloneNode(true));}
        if(cardDisplay){content.appendChild(cardDisplay.cloneNode(true));}
        modal.style.display = 'block';}
    function openPetDisplayModal(){const modal = document.getElementById('pet-display-modal');const content = document.getElementById('pet-display-modal-content');const equippedPet = getEquippedPet();let html = '<h2 style="color:#fa709a;margin-bottom:15px;">🐾 當前寵物</h2>';if(!equippedPet){html += '<p style="color:#c0c0c0;text-align:center;padding:20px;">無裝備寵物</p>';} else {const rarityColor = getRarityColor(equippedPet.rarity);const skillsHtml =(equippedPet.skills || []).map(skill => {const chancePercent = Math.round(skill.chance * 100);return `<div style="font-size:0.85rem;color:#c0c0c0;margin-top:5px;">${skill.name}(${chancePercent}%):${skill.description}</div>`;}).join('');html += `<div style="background:rgba(250,112,154,0.1);padding:20px;border-radius:8px;border:2px solid rgba(250,112,154,0.3);">`;html += `<div style="display:flex;gap:20px;align-items:center;margin-bottom:15px;">`;html += `<div style="font-size:4rem;">${equippedPet.icon}</div>`;html += `<div style="flex:1;">`;html += `<div style="font-size:1.5rem;font-weight:bold;color:${rarityColor};margin-bottom:8px;">${equippedPet.name}</div>`;html += `<div style="color:#c0c0c0;font-size:1rem;margin-bottom:8px;">等級${equippedPet.level} | <span style="color:${rarityColor};">${equippedPet.rarity}</span></div>`;html += `<div style="font-size:1rem;color:#00ff88;">ATK:${equippedPet.stats.atk} | DEF:${equippedPet.stats.def} | HP:${equippedPet.stats.hp}/${equippedPet.stats.maxHp}</div>`;html += `</div></div>`;html += `<div style="background:rgba(0,0,0,0.3);padding:15px;border-radius:8px;">`;html += `<div style="color:#ffd700;font-size:1.1rem;font-weight:bold;margin-bottom:10px;">技能</div>`;html += skillsHtml;html += `</div></div>`;}
        html += '<p style="color:#888;text-align:center;margin-top:20px;font-size:0.9rem;">更多寵物資訊請通過寵物按鈕查看</p>';content.innerHTML = html;modal.style.display = 'block';}
    function toggleEquipmentMenu(){const submenu = document.getElementById('equipment-submenu');const btn = document.getElementById('equipment-menu-btn');if(submenu.style.display === 'none' || submenu.style.display === ''){submenu.style.display = 'flex';btn.textContent = '🎽 裝備一覽 ▲';} else {submenu.style.display = 'none';btn.textContent = '🎽 裝備一覽';}}
    
    // 快捷功能標籤切換
    function switchQuickTab(tabName, evt) {
        // 移除所有標籤的 active 狀態
        document.querySelectorAll('.nav-tab').forEach(tab => tab.classList.remove('active'));
        // 隱藏所有內容
        document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
        // 啟用選中的標籤
        if (evt && (evt.currentTarget || evt.target)) {
            (evt.currentTarget || evt.target).classList.add('active');
        } else {
            // 如果沒有 event，根據 tabName 找到對應的按鈕
            const tabs = document.querySelectorAll('.nav-tab');
            tabs.forEach(tab => {
                if (tab.textContent.includes(tabName === 'character' ? '角色' : 
                    tabName === 'shop' ? '商店' : 
                    tabName === 'growth' ? '成長' : '系統')) {
                    tab.classList.add('active');
                }
            });
        }
        // 顯示對應內容
        const targetContent = document.getElementById('tab-' + tabName);
        if (targetContent) {
            targetContent.classList.add('active');
        }
    }
    function closeEquipmentMenu(){const submenu = document.getElementById('equipment-submenu');const btn = document.getElementById('equipment-menu-btn');if(submenu) submenu.style.display = 'none';if(btn) btn.textContent = '🎽 裝備一覽';}
    function closeModal(modalId){const modal = document.getElementById(modalId);if(modal){modal.style.display = 'none';}}
    window.onclick = function(event){const modals = ['character-modal','stats-modal','equipment-display-modal','companion-display-modal','card-display-modal','pet-display-modal'];modals.forEach(modalId => {const modal = document.getElementById(modalId);if(modal && event.target === modal){closeModal(modalId);}});}
    document.addEventListener('keydown',function(event){if(event.key === 'Escape'){const modals = ['character-modal','stats-modal','equipment-display-modal','companion-display-modal','card-display-modal','pet-display-modal'];modals.forEach(modalId => {const modal = document.getElementById(modalId);if(modal && modal.style.display === 'block'){closeModal(modalId);}});}});function showIterationButton(){const iterationRow = document.getElementById('iteration-row');const iterationBtn = document.getElementById('quick-iteration-btn');if(iterationRow && iterationBtn){iterationRow.style.display = 'flex';iterationBtn.style.display = 'block';}}
function getLocalDateKey(date = new Date()){
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}
function ensureEndlessModeState(){
    if(!gameState.endlessMode) gameState.endlessMode = {};
    const mode = gameState.endlessMode;
    mode.unlocked = mode.unlocked === true;
    mode.active = mode.active === true;
    mode.currentFloor = Math.max(1, Number(mode.currentFloor) || 1);
    mode.highestFloor = Math.max(0, Number(mode.highestFloor) || 0);
    mode.checkpoint = Math.max(1, Number(mode.checkpoint) || 1);
    if(!Array.isArray(mode.buffs)) mode.buffs = [];
    if(!mode.buffStats || typeof mode.buffStats !== 'object') mode.buffStats = {};
    if(!mode.stats || typeof mode.stats !== 'object') mode.stats = {};
    ['totalKills','totalGold','totalFloors','totalRuns','averageFloor'].forEach(key => {
        mode.stats[key] = Math.max(0, Number(mode.stats[key]) || 0);
    });
    return mode;
}
function startEndlessChallenge(){
    if(gameState.player.level < 30){
        addLog('系統','🗼 無盡挑戰需要達到 等級30 才能解鎖！');
        return;
    }
    ensureEndlessModeState();
    if(!gameState.endlessMode.unlocked){
        gameState.endlessMode.unlocked = true;
        addLog('系統','🗼 無盡挑戰已解鎖！');
    }
    openEndlessModal();
}
// generateEndlessMonster moved to game.js (single source of truth)
function showEndlessChallengeModal(){
    const modal = document.getElementById('endless-challenge-modal');
    modal.style.display = 'flex';
    modal.classList.add('active');
    
    const enemy = gameState.endlessMode.currentBattle.enemy;
    const floor = gameState.endlessMode.currentFloor;
    
    // 更新層數顯示
    document.getElementById('endless-floor').textContent = floor;
    
    // 更新玩家資訊
    document.getElementById('endless-player-name').textContent = gameState.player.name || '玩家';
    document.getElementById('endless-player-level').textContent = gameState.player.level || 1;
    
    // 使用保存的HP或當前HP，確保是整數
    const playerHp = Math.floor(Number(gameState.endlessMode.currentPlayerHp) || Number(gameState.player.hp) || Number(gameState.player.maxHp) || 100);
    const playerMaxHp = Math.floor(Number(gameState.player.maxHp) || 100);
    const playerAtk = Math.floor(Number(gameState.player.atk) || 10);
    const playerDef = Math.floor(Number(gameState.player.def) || 5);
    const playerCrit = Math.floor(Number(gameState.player.crit) || 5);
    
    document.getElementById('endless-player-hp').textContent = playerHp;
    document.getElementById('endless-player-hp-max').textContent = playerMaxHp;
    document.getElementById('endless-player-atk').textContent = playerAtk;
    document.getElementById('endless-player-def').textContent = playerDef;
    document.getElementById('endless-player-crit').textContent = playerCrit;
    document.getElementById('endless-player-dodge').textContent = Math.floor(Number(gameState.player.dodge) || 0);
    
    // 更新敵人資訊，確保都是有效數值
    const enemyHp = Math.floor(Number(enemy.hp) || Number(enemy.maxHp) || 100);
    const enemyMaxHp = Math.floor(Number(enemy.maxHp) || enemyHp || 100);
    const enemyAtk = Math.floor(Number(enemy.atk) || 10);
    const enemyDef = Math.floor(Number(enemy.def) || 5);
    const enemyCrit = Math.floor(Number(enemy.crit) || 5);
    const enemyDodge = Math.floor(Number(enemy.dodge) || 0);
    
    const enemyNameEl = document.getElementById('endless-enemy-name');const enemyTypeTag = enemy.isBoss ? '👑 魔尊' : '👹';enemyNameEl.innerHTML = `${enemyTypeTag} ${enemy.icon || ''} <span style="font-weight:bold;">${enemy.name}</span> <span style="font-size:0.85rem;color:#ef5350;">等級${enemy.level}</span>`;
    document.getElementById('endless-enemy-atk').textContent = enemyAtk;
    document.getElementById('endless-enemy-def').textContent = enemyDef;
    document.getElementById('endless-enemy-crit').textContent = enemyCrit;
    document.getElementById('endless-enemy-dodge').textContent = enemyDodge;
    document.getElementById('endless-enemy-hp').textContent = enemyHp;
    document.getElementById('endless-enemy-hp-max').textContent = enemyMaxHp;
    
    // 同步敵人數據
    enemy.hp = enemyHp;
    enemy.maxHp = enemyMaxHp;
    enemy.atk = enemyAtk;
    enemy.def = enemyDef;
    enemy.crit = enemyCrit;
    enemy.dodge = enemyDodge;
    
    // 更新血條
    const playerHpPercent = Math.min(100, (playerHp / playerMaxHp) * 100);
    document.getElementById('endless-player-hp-bar').style.width = playerHpPercent + '%';
    document.getElementById('endless-enemy-hp-bar').style.width = '100%';
    
    // 清空戰鬥日誌
    document.getElementById('endless-battle-log').innerHTML = '<div style="text-align:center;color:#888;">等待戰鬥開始...</div>';
    
    // 顯示開始按鈕
    document.getElementById('endless-battle-start-btn').style.display = 'block';
}
// 全域變數追蹤戰鬥計時器
let endlessBattleInterval = null;
let endlessBattleCancel = null;

function cancelEndlessBattle(){
    if(typeof endlessBattleCancel === 'function') endlessBattleCancel();
    endlessBattleCancel = null;
    if(endlessBattleInterval){
        clearInterval(endlessBattleInterval);
        endlessBattleInterval = null;
    }
    if(gameState.endlessMode) gameState.endlessMode.inBattle = false;
}

function checkAffixTrigger(affix,isEnemy=false){const affixTriggers={'火焰':{chance:30,effect:()=>{const dmg=Math.floor(Math.random()*20+10);addEndlessLog(`🔥 ${isEnemy?'敵人':'你'}觸發火焰詞綴！造成額外 ${dmg} 傷害`);return dmg;}},'冰霜':{chance:25,effect:()=>{const reduction=Math.floor(Math.random()*15+10);addEndlessLog(`❄️ ${isEnemy?'敵人':'你'}觸發冰霜詞綴！減少傷害 ${reduction}%`);return -reduction;}},'閃電':{chance:25,effect:()=>{const dmg=Math.floor(Math.random()*25+15);addEndlessLog(`⚡ ${isEnemy?'敵人':'你'}觸發閃電詞綴！造成額外 ${dmg} 傷害`);return dmg;}},'爆炸':{chance:20,effect:()=>{const dmg=Math.floor(Math.random()*30+20);addEndlessLog(`💥 ${isEnemy?'敵人':'你'}觸發爆炸詞綴！造成額外 ${dmg} 傷害`);return dmg;}},'銳利':{chance:35,effect:()=>{const dmg=Math.floor(Math.random()*35+25);addEndlessLog(`🗡 ${isEnemy?'敵人':'你'}觸發銳利詞綴！造成額外 ${dmg} 傷害`);return dmg;}},'堅固':{chance:30,effect:()=>{const reduction=Math.floor(Math.random()*20+15);addEndlessLog(`🛡 ${isEnemy?'敵人':'你'}觸發堅固詞綴！減少傷害 ${reduction}%`);return -reduction;}},'水流':{chance:28,effect:()=>{const reduction=Math.floor(Math.random()*15+10);addEndlessLog(`🌊 ${isEnemy?'敵人':'你'}觸發水流詞綴！減少傷害 ${reduction}%`);return -reduction;}},'生命':{chance:40,effect:()=>{const heal=Math.floor(Math.random()*50+30);addEndlessLog(`❤ ${isEnemy?'敵人':'你'}觸發生命詞綴！恢復 ${heal} 生命`);return heal;}},'再生':{chance:35,effect:()=>{const heal=Math.floor(Math.random()*60+40);addEndlessLog(`🌿 ${isEnemy?'敵人':'你'}觸發再生詞綴！恢復 ${heal} 生命`);return heal;}},'聖光':{chance:30,effect:()=>{const heal=Math.floor(Math.random()*40+20);addEndlessLog(`✨ ${isEnemy?'敵人':'你'}觸發聖光詞綴！恢復 ${heal} 生命`);return heal;}},'毒液':{chance:25,effect:()=>{const dmg=Math.floor(Math.random()*20+10);addEndlessLog(`☠ ${isEnemy?'敵人':'你'}觸發毒液詞綴！造成額外 ${dmg} 毒傷`);return dmg;}},'黑暗':{chance:22,effect:()=>{const dmg=Math.floor(Math.random()*25+15);addEndlessLog(`🌑 ${isEnemy?'敵人':'你'}觸發黑暗詞綴！造成額外 ${dmg} 傷害`);return dmg;}},'虛空':{chance:20,effect:()=>{const dmg=Math.floor(Math.random()*30+20);addEndlessLog(`👁 ${isEnemy?'敵人':'你'}觸發虛空詞綴！造成額外 ${dmg} 真實傷害`);return dmg;}}};if(!affixTriggers[affix.name])return 0;if(Math.random()*100<affixTriggers[affix.name].chance){return affixTriggers[affix.name].effect();}return 0;}

function endlessBattle(){
    if(!gameState.endlessMode?.active || gameState.endlessMode.inBattle || !gameState.endlessMode.currentBattle?.enemy) return;
    cancelEndlessBattle();
    
    document.getElementById('endless-battle-start-btn').style.display = 'none';
    
    // 保存戰鬥前的HP
    const savedPlayerHp = Math.floor(Number(gameState.endlessMode.currentPlayerHp) || Number(gameState.player.hp) || Number(gameState.player.maxHp) || 100);
    gameState.player.hp = savedPlayerHp;
    
    const enemy = gameState.endlessMode.currentBattle.enemy;
    
    // 標記當前處於無盡挑戰模式，讓addLog函數知道要輸出到無盡挑戰日誌
    gameState.endlessMode.inBattle = true;
    
    // 不關閉無盡挑戰的戰鬥UI，保持顯示
    // 使用標準的battle函數，但使用自定義的回調
    endlessBattleCancel = battle(enemy, 
        // 勝利回調
        (victoryEnemy, battleStats) => {
            // 清除無盡挑戰戰鬥標記
            gameState.endlessMode.inBattle = false;
            endlessBattleCancel = null;
            
            // 保存當前玩家HP用於下一層
            gameState.endlessMode.currentPlayerHp = gameState.player.hp;
            
            // 顯示無盡挑戰的獎勵窗口
            setTimeout(() => showEndlessRewardWindow(), 500);
        },
        // 失敗回調
        () => {
            // 清除無盡挑戰戰鬥標記
            gameState.endlessMode.inBattle = false;
            endlessBattleCancel = null;
            
            // 顯示無盡挑戰的失敗窗口
            setTimeout(() => showEndlessDefeatWindow(), 500);
        }
    );
}
function updateEndlessPlayerHP(hp,maxHp){
    hp = Math.max(0, Math.floor(Number(hp) || 0));
    maxHp = Math.max(1, Math.floor(Number(maxHp) || 1));
    const hpPercent = Math.max(0, Math.min(100, (hp / maxHp) * 100));
    const hpBar = document.getElementById('endless-player-hp-bar');
    const hpEl = document.getElementById('endless-player-hp');
    const hpMaxEl = document.getElementById('endless-player-hp-max');
    if(!hpBar || !hpEl || !hpMaxEl) return;
    let bgColor = '#4CAF50';
    if(hpPercent <= 20){
        bgColor = '#F44336';
    } else if(hpPercent <= 40){
        bgColor = '#FF9800';
    } else if(hpPercent <= 70){
        bgColor = '#FFC107';
    }
    hpBar.style.background = `linear-gradient(90deg,${bgColor} 0%,${bgColor}dd 100%)`;
    hpBar.style.width = hpPercent + '%';
    hpEl.textContent = hp;
    hpMaxEl.textContent = maxHp;
}
function updateEndlessEnemyHP(hp,maxHp){
    hp = Math.max(0, Math.floor(Number(hp) || 0));
    maxHp = Math.max(1, Math.floor(Number(maxHp) || 1));
    const hpPercent = Math.max(0, Math.min(100, (hp / maxHp) * 100));
    const hpBar = document.getElementById('endless-enemy-hp-bar');
    const hpEl = document.getElementById('endless-enemy-hp');
    const hpMaxEl = document.getElementById('endless-enemy-hp-max');
    if(!hpBar || !hpEl || !hpMaxEl) return;
    let bgColor = '#F44336';
    if(hpPercent > 70){
        bgColor = '#4CAF50';
    } else if(hpPercent > 40){
        bgColor = '#FFC107';
    } else if(hpPercent > 20){
        bgColor = '#FF9800';
    }
    hpBar.style.background = `linear-gradient(90deg,${bgColor} 0%,${bgColor}dd 100%)`;
    hpBar.style.width = hpPercent + '%';
    hpEl.textContent = hp;
    hpMaxEl.textContent = maxHp;
}
function addEndlessLog(message){const logContainer = document.getElementById('endless-battle-log');if(logContainer.innerHTML.includes('等待戰鬥開始')){logContainer.innerHTML = '';}
    const logEntry = document.createElement('div');logEntry.className = 'endless-log-entry';logEntry.style.marginBottom = '6px';logEntry.style.padding = '6px';logEntry.style.borderRadius = '4px';logEntry.style.backgroundColor = 'rgba(255,255,255,0.05)';let textColor = '#fff';if(message.includes('爆擊')){textColor = '#ff922b';} else if(message.includes('造成')){textColor = '#ff6b6b';} else if(message.includes('回復')){textColor = '#51cf66';} else if(message.includes('增強') || message.includes('加強')){textColor = '#74c0fc';} else if(message.includes('減弱') || message.includes('削弱')){textColor = '#ffd93d';} else if(message.includes('回合')){textColor = '#ffd700';} else if(message.includes('失敗') || message.includes('落空')){textColor = '#a8a8a8';}
    logEntry.innerHTML = `<span style="color:${textColor};">${message}</span>`;logContainer.appendChild(logEntry);logContainer.scrollTop = logContainer.scrollHeight;}
function showEndlessDefeatWindow(options = {}){
    cancelEndlessBattle();
    
    gameState.endlessMode.active = false;
    gameState.endlessMode.todayFailed = true;
    
    // 更新最高層數記錄
    const currentFloor = gameState.endlessMode.currentFloor || gameState.endlessMode.floor || 1;
    const highestClearedFloor = Math.max(0, currentFloor - 1);
    if(highestClearedFloor > (gameState.endlessMode.highestFloor || 0)){
        gameState.endlessMode.highestFloor = highestClearedFloor;
    }
    
    // 更新戰敗視窗顯示
    const defeatFloorEl = document.getElementById('endless-defeat-floor');
    if(defeatFloorEl) defeatFloorEl.textContent = currentFloor;
    
    const modal = document.getElementById('endless-defeat-modal');
    if(modal && !options.native){
        modal.style.display = 'flex';
        modal.classList.add('active');
    }
    
    // 重置連勝
    if(gameState.stats) gameState.stats.currentWinStreak = 0;
    
    // 恢復玩家HP到滿血（戰敗後恢復）
    gameState.player.hp = gameState.player.maxHp;
    
    saveGame();
}
function generateEndlessChest(floor,winStreak=0){const chestRarities=[{rarity:'common',chance:0.45,amount:[1,2]},{rarity:'uncommon',chance:0.30,amount:[2,4]},{rarity:'rare',chance:0.15,amount:[3,6]},{rarity:'epic',chance:0.07,amount:[5,10]},{rarity:'legendary',chance:0.025,amount:[8,15]},{rarity:'mythic',chance:0.004,amount:[15,30]},{rarity:'eternal',chance:0.001,amount:[30,60]}];let rarityBonus=0;if(floor>=10)rarityBonus+=0.02;if(floor>=20)rarityBonus+=0.02;if(floor>=30)rarityBonus+=0.02;if(floor>=50)rarityBonus+=0.02;let streakBonus=0;if(winStreak>=5)streakBonus+=0.01;if(winStreak>=10)streakBonus+=0.02;if(winStreak>=20)streakBonus+=0.03;if(winStreak>=50)streakBonus+=0.05;let totalBonus=Math.min(rarityBonus+streakBonus,0.5);let roll=Math.random();let selectedRarity=chestRarities[0];let cumulativeChance=0;for(let i=0;i<chestRarities.length;i++){cumulativeChance+=chestRarities[i].chance;if(roll<cumulativeChance){selectedRarity=chestRarities[i];break;}}if(totalBonus>0&&selectedRarity.rarity!=='eternal'){let upgradeRoll=Math.random();if(upgradeRoll<totalBonus){let idx=chestRarities.findIndex(r=>r.rarity===selectedRarity.rarity);if(idx<chestRarities.length-1){selectedRarity=chestRarities[idx+1];}}}const[min,max]=selectedRarity.amount;let amount=Math.floor(min+Math.random()*(max-min+1));const floorBonus=Math.floor(amount*(floor-1)*0.005);amount+=floorBonus;const shardType=selectEndlessShardType(selectedRarity.rarity);const MATERIAL_DROPS={common:{evolutionStone:[0,0],eternalSource:[0,0]},uncommon:{evolutionStone:[0,1],eternalSource:[0,0]},rare:{evolutionStone:[1,3],eternalSource:[0,0]},epic:{evolutionStone:[3,8],eternalSource:[0,0]},legendary:{evolutionStone:[8,15],eternalSource:[0,1]},mythic:{evolutionStone:[15,30],eternalSource:[1,3]},eternal:{evolutionStone:[30,60],eternalSource:[3,8]}};const evoRange=MATERIAL_DROPS[selectedRarity.rarity].evolutionStone;const eteRange=MATERIAL_DROPS[selectedRarity.rarity].eternalSource;const evolutionStone=evoRange[1]>0?evoRange[0]+Math.floor(Math.random()*(evoRange[1]-evoRange[0]+1)):0;const eternalSource=eteRange[1]>0?eteRange[0]+Math.floor(Math.random()*(eteRange[1]-eteRange[0]+1)):0;return{rarity:selectedRarity.rarity,shardType:shardType,amount:amount,floor:floor,evolutionStone:evolutionStone,eternalSource:eternalSource};}

function selectEndlessShardType(chestRarity){const shardWeights={common:{'equipment':50,'card':50},uncommon:{'equipment':35,'card':35,'companion':20,'elemental':10},rare:{'equipment':25,'card':25,'companion':20,'elemental':15,'dragon':10,'mecha':5},epic:{'equipment':20,'card':20,'companion':15,'dragon':15,'mecha':15,'void':10,'elemental':5},legendary:{'dragon':25,'mecha':25,'void':25,'companion':15,'elemental':10},mythic:{'dragon':30,'mecha':30,'void':30,'reincarnation':10},eternal:{'dragon':25,'mecha':25,'void':25,'reincarnation':25}};const weights=shardWeights[chestRarity];const totalWeight=Object.values(weights).reduce((a,b)=>a+b,0);let roll=Math.random()*totalWeight;for(const[type,weight]of Object.entries(weights)){roll-=weight;if(roll<=0)return type;}return Object.keys(weights)[0];}

function getShardIcon(shardType){const icons={'equipment':'🔷','card':'🎴','companion':'🌟','elemental':'💎','dragon':'🐉','mecha':'🤖','void':'👁️','reincarnation':'♲️'};return icons[shardType]||'❓';}

function getShardName(shardType){const names={'equipment':'裝備碎片','card':'卡牌碎片','companion':'隨從碎片','elemental':'元素碎片','dragon':'龍族碎片','mecha':'機械族碎片','void':'虛空族碎片','reincarnation':'輪迴碎片'};return names[shardType]||'未知碎片';}

function addShardToInventory(shardType,amount){
    // 輪迴碎片只有一種：併進迭代的輪迴碎片，可兌換輪迴套裝。
    if(shardType==='reincarnation'){if(!gameState.iteration)gameState.iteration={};gameState.iteration.reincarnationShards=(Number(gameState.iteration.reincarnationShards)||0)+amount;return;}
    if(!gameState.player.shardsByType){gameState.player.shardsByType={};}
    if(!gameState.player.shardsByType[shardType]){gameState.player.shardsByType[shardType]=0;}
    gameState.player.shardsByType[shardType]+=amount;
}

function showEndlessRewardWindow(options = {}){
    if(endlessBattleInterval){
        clearInterval(endlessBattleInterval);
        endlessBattleInterval = null;
    }
    const floor = gameState.endlessMode.currentFloor;
    if(gameState.endlessMode.lastRewardedFloor === floor) return;
    gameState.endlessMode.lastRewardedFloor = floor;
    updateQuestProgress('endless_floors',floor,true);
    if(floor % 10 === 0){
        gameState.endlessMode.checkpoint = floor;
        addLog('無盡模式',`📍 已設置檢查點：第 ${floor} 層`);
    }
    gameState.endlessMode.stats.totalKills = (gameState.endlessMode.stats.totalKills || 0) + 1;
    gameState.endlessMode.stats.totalFloors = (gameState.endlessMode.stats.totalFloors || 0) + 1;
    gameState.endlessMode.stats.averageFloor = gameState.endlessMode.stats.totalRuns > 0 ? Math.floor(gameState.endlessMode.stats.totalFloors / gameState.endlessMode.stats.totalRuns) : 0;
    // 刷新歷史最高層：該層靈石與歷練加倍；重打舊樓層不加。
    const newRecord = floor > (gameState.endlessMode.highestFloor || 0);
    if(newRecord){
        gameState.endlessMode.highestFloor = floor;
    }
    // Keep the opening ten floors, then grow linearly even on checkpoint replays.
    const baseReward = Math.floor(100 * Math.pow(1.15, Math.min(floor, 10))) + 25 * Math.max(0, floor - 10);
    let goldReward = baseReward + Math.floor(Math.random() * baseReward * 0.5);
    // Past floor 50 grow by 2% of the floor-50 reward a floor, so a fast climber cannot outlevel the daily pace.
    let expReward = Math.floor(50 * Math.pow(1.12, Math.min(floor, 50)) * (1 + 0.02 * Math.max(0, floor - 50)));
    if(gameState.endlessMode.buffStats){
        if(gameState.endlessMode.buffStats.gold){
            goldReward = Math.floor(goldReward * (1 + gameState.endlessMode.buffStats.gold));
        }
        if(gameState.endlessMode.buffStats.exp){
            expReward = Math.floor(expReward * (1 + gameState.endlessMode.buffStats.exp));
        }
    }
    if(newRecord){goldReward *= 2;expReward *= 2;}
    goldReward=scaleGameBattleReward(goldReward);expReward=scaleGameBattleReward(expReward);
    gameState.player.gold = (gameState.player.gold || 0) + goldReward;
    gameState.player.exp = (gameState.player.exp || 0) + expReward;
    gameState.endlessMode.stats.totalGold = (gameState.endlessMode.stats.totalGold || 0) + goldReward;
    let chest = generateEndlessChest(floor, gameState.stats?.currentWinStreak || 0);
    // 每 10 層守護者的寶箱保底稀有以上：抽到凡品或優良就重抽。
    if(floor % 10 === 0){for(let i = 0;i < 200 && (chest.rarity === 'common' || chest.rarity === 'uncommon');i++) chest = generateEndlessChest(floor, gameState.stats?.currentWinStreak || 0);}
    chest.amount += globalThis.ClassTalents?.rank(gameState,'support-12') || 0;
    if(chest.shardType === 'equipment'){
        gameState.player.shards = (gameState.player.shards || 0) + chest.amount;
    } else {
        addShardToInventory(chest.shardType, chest.amount);
    }
    if(chest.evolutionStone > 0){
        if(!gameState.materials) gameState.materials = {};
        if(!gameState.materials.evolutionStone) gameState.materials.evolutionStone = 0;
        gameState.materials.evolutionStone += chest.evolutionStone;
    }
    if(chest.eternalSource > 0){
        if(!gameState.materials) gameState.materials = {};
        if(!gameState.materials.eternalSource) gameState.materials.eternalSource = 0;
        gameState.materials.eternalSource += chest.eternalSource;
    }
    if(!gameState.stats) gameState.stats = {};
    gameState.stats.currentWinStreak = (gameState.stats.currentWinStreak || 0) + 1;
    gameState.endlessMode.currentPlayerHp = gameState.player.hp;
    
    // 檢查升級
    if(typeof levelUp === 'function' && gameState.player.exp >= gameState.player.expToNext){
        levelUp();
    }
    
    // 更新UI
    if(typeof updateUI === 'function') updateUI();
    
    if(options.native)return {floor,gold:goldReward,exp:expReward,chest,record:newRecord};
    // 顯示獎勵視窗
    const modal = document.getElementById('endless-reward-modal');
    if(modal){
        // 更新層數顯示
        const floorEl = document.getElementById('endless-reward-floor');
        if(floorEl) floorEl.textContent = floor;
        
        // 更新獎勵內容
        const rewardContent = modal.querySelector('.modal-content');
        if(rewardContent){
            const rarityColors = {
                'common': '#9ca3af',
                'uncommon': '#10b981',
                'rare': '#3b82f6',
                'epic': '#a855f7',
                'legendary': '#f59e0b',
                'mythic': '#ef4444',
                'eternal': '#ffd700'
            };
            const rarityColor = rarityColors[chest.rarity] || '#fff';
            const rarityLabel = typeof getRarityLabel === 'function' ? getRarityLabel(chest.rarity) : chest.rarity;
            
            rewardContent.innerHTML = `
                <h2 style="color:#FFD700;margin:0 0 15px 0;font-size:2rem;text-shadow:0 2px 8px rgba(255,215,0,0.5);">🎉 勝利！</h2>
                <p style="color:#81c784;font-size:1.1rem;margin:15px 0;font-weight:bold;">成功通過第 <span style="color:#FFD700;font-size:1.3rem;">${floor}</span> 層</p>
                <div style="background:rgba(76,175,80,0.15);padding:15px;border-radius:10px;margin:15px 0;border:1px solid rgba(76,175,80,0.3);">
                    <p style="color:#fff;margin:0 0 10px 0;font-size:0.95rem;">獲得獎勵：</p>
                    <div style="display:flex;justify-content:center;gap:20px;flex-wrap:wrap;">
                        <span style="color:#ffd700;font-weight:bold;">💰 ${goldReward.toLocaleString()}</span>
                        <span style="color:#4EA5FF;font-weight:bold;">⭐ ${expReward.toLocaleString()}</span>
                    </div>
                </div>
                <div style="background:rgba(255,215,0,0.1);padding:15px;border-radius:10px;margin:15px 0;border:2px solid ${rarityColor};">
                    <p style="color:#ffd700;font-weight:bold;margin:0 0 8px 0;">📦 寶箱掉落</p>
                    <p style="color:#fff;font-size:1.2rem;margin:8px 0;">${getShardIcon(chest.shardType)} ${getShardName(chest.shardType)} ×${chest.amount}</p>
                    ${chest.evolutionStone > 0 ? `<p style="color:#8a2be2;font-size:1rem;margin:4px 0;">🪨 進化石 ×${chest.evolutionStone}</p>` : ''}
                    ${chest.eternalSource > 0 ? `<p style="color:#ffd700;font-size:1rem;margin:4px 0;">💫 永恆之源 ×${chest.eternalSource}</p>` : ''}
                    <p style="color:${rarityColor};font-size:0.85rem;margin:5px 0;">${rarityLabel}</p>
                </div>
                <p style="color:#aaa;font-size:0.85rem;margin:10px 0;">🔥 連勝: ${gameState.stats.currentWinStreak} | 🏆 最高: ${gameState.endlessMode.highestFloor || floor}</p>
                <button onclick="continueNextFloor()" style="width:100%;padding:14px;background:linear-gradient(135deg,#4CAF50 0%,#45a049 100%);color:white;border:none;border-radius:8px;cursor:pointer;font-weight:bold;font-size:1rem;margin-top:15px;">➡️ 繼續下一層</button>
                <button onclick="closeEndlessChallengeModal()" style="width:100%;padding:14px;background:linear-gradient(135deg,#666 0%,#444 100%);color:white;border:none;border-radius:8px;cursor:pointer;font-weight:bold;font-size:1rem;margin-top:10px;">❌ 退出並保存</button>
            `;
        }
        
        modal.style.display = 'flex';
        modal.classList.add('active');
    }
    
    saveGame();
}
function continueNextFloor(){
    const modals = ['endless-defeat-modal', 'endless-reward-modal', 'endless-challenge-modal', 'endless-buff-modal', 'endless-special-reward-modal'];
    modals.forEach(id => {
        const modal = document.getElementById(id);
        if(modal){
            modal.style.display = 'none';
            modal.classList.remove('active');
        }
    });
    const completedFloor = gameState.endlessMode.currentFloor;
    if(completedFloor === gameState.endlessMode.talentStartFloor){advanceEndlessFloor();return;}
    if(completedFloor % 50 === 0){
        showEndlessSpecialReward();
        return;
    }
    if(completedFloor % 20 === 0){
        showEndlessBuffSelection();
        return;
    }
    advanceEndlessFloor();
}
function advanceEndlessFloor(){
    gameState.endlessMode.currentFloor++;
    gameState.endlessMode.lastRewardedFloor = null;
    startEndlessFloor();
}
function showEndlessBuffSelection(options = {}){
    const floor = gameState.endlessMode.currentFloor;
    const buffOptions = [
        {name:'力量強化',icon:'⚔️',desc:'攻擊力+10%',effect:{atk:0.1}},
        {name:'防禦強化',icon:'🛡️',desc:'防禦力+10%',effect:{def:0.1}},
        {name:'生命強化',icon:'❤️',desc:'最大生命+15%',effect:{hp:0.15}},
        {name:'暴擊強化',icon:'💥',desc:'暴擊率+5%',effect:{crit:5}},
        {name:'暴傷強化',icon:'⚡',desc:'暴擊傷害+20%',effect:{critDmg:20}},
        {name:'吸血強化',icon:'🩸',desc:'吸血+3%',effect:{lifeSteal:3}},
        {name:'穿透強化',icon:'🗡️',desc:'無視防禦+5%',effect:{armorPen:5}},
        {name:'歷練強化',icon:'⭐',desc:'歷練獲得+15%',effect:{exp:0.15}},
        {name:'金幣強化',icon:'💰',desc:'金幣獲得+15%',effect:{gold:0.15}},
        {name:'全能強化',icon:'✨',desc:'全屬性+5%',effect:{all:0.05}}
    ];
    const selectedBuffs = [];
    const rank = globalThis.ClassTalents?.rank(gameState,'support-14') || 0;
    if(rank){
        const size = rank >= 2 ? 4 : 3;
        const excluded = options.reroll ? gameState.endlessMode.pendingBuffs : [];
        const pool = buffOptions.filter(b=>!excluded.some(old=>old.name===b.name));
        while(selectedBuffs.length < size && pool.length){
            selectedBuffs.push(pool.splice(Math.floor(Math.random() * pool.length),1)[0]);
        }
    } else while(selectedBuffs.length < 3){
        const buff = buffOptions[Math.floor(Math.random() * buffOptions.length)];
        if(!selectedBuffs.find(b => b.name === buff.name)){
            selectedBuffs.push(buff);
        }
    }
    if(options.native){gameState.endlessMode.pendingBuffs=selectedBuffs;return selectedBuffs;}
    let modal = document.getElementById('endless-buff-modal');
    if(!modal){
        const buffModal = document.createElement('div');
        buffModal.id = 'endless-buff-modal';
        buffModal.className = 'modal';
        buffModal.style.cssText = 'display:flex;position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.8);z-index:10000;align-items:center;justify-content:center;';
        buffModal.innerHTML = `
            <div class="modal-content" style="max-width:600px;background:linear-gradient(135deg,rgba(156,39,176,0.95) 0%,rgba(120,30,140,0.95) 100%);border:2px solid rgba(255,215,0,0.5);border-radius:15px;padding:30px;">
                <h2 style="color:#ffd700;text-align:center;margin-bottom:20px;font-size:2rem;">✨ 選擇永久Buff</h2>
                <p style="color:#e0e6ff;text-align:center;margin-bottom:25px;">第 ${floor} 層 - 選擇一個永久Buff（可疊加）</p>
                <div id="endless-buff-options" style="display:flex;flex-direction:column;gap:12px;margin-bottom:20px;"></div>
            </div>
        `;
        document.body.appendChild(buffModal);
        modal = buffModal;
    }
    const optionsContainer = document.getElementById('endless-buff-options');
    if(optionsContainer){
        optionsContainer.innerHTML = selectedBuffs.map((buff, index) => `
            <button onclick="selectEndlessBuff(${index})" style="
                background:linear-gradient(135deg,rgba(255,215,0,0.2) 0%,rgba(255,165,0,0.2) 100%);
                border:2px solid rgba(255,215,0,0.5);
                border-radius:10px;
                padding:20px;
                color:#fff;
                cursor:pointer;
                transition:all 0.3s;
                text-align:left;
            " onmouseover="this.style.background='linear-gradient(135deg,rgba(255,215,0,0.4) 0%,rgba(255,165,0,0.4) 100%)';this.style.transform='translateX(5px)';" onmouseout="this.style.background='linear-gradient(135deg,rgba(255,215,0,0.2) 0%,rgba(255,165,0,0.2) 100%)';this.style.transform='';">
                <div style="display:flex;align-items:center;gap:15px;">
                    <span style="font-size:2.5rem;">${buff.icon}</span>
                    <div style="flex:1;">
                        <div style="font-size:1.2rem;font-weight:bold;color:#ffd700;margin-bottom:5px;">${buff.name}</div>
                        <div style="font-size:0.95rem;color:#e0e6ff;">${buff.desc}</div>
                    </div>
                </div>
            </button>
        `).join('');
    }
    gameState.endlessMode.pendingBuffs = selectedBuffs;
    modal.style.display = 'flex';
}
function selectEndlessBuff(index, options = {}){
    const buff = gameState.endlessMode.pendingBuffs?.[index];
    if(!buff)return false;
    if(!gameState.endlessMode.buffs) gameState.endlessMode.buffs = [];
    gameState.endlessMode.buffs.push(buff);
    applyEndlessBuff(buff);
    addLog('無盡模式',`✨ 獲得永久Buff：${buff.icon} ${buff.name}`);
    delete gameState.endlessMode.pendingBuffs;
    const modal = document.getElementById('endless-buff-modal');
    if(modal) modal.style.display = 'none';
    if(!options.native)advanceEndlessFloor();
    return true;
}
function applyEndlessBuff(buff){
    if(!gameState.endlessMode.buffStats) gameState.endlessMode.buffStats = {};
    Object.keys(buff.effect).forEach(key => {
        if(!gameState.endlessMode.buffStats[key]) gameState.endlessMode.buffStats[key] = 0;
        if(key === 'all'){
            ['atk', 'def', 'hp', 'crit', 'critDmg'].forEach(stat => {
                if(!gameState.endlessMode.buffStats[stat]) gameState.endlessMode.buffStats[stat] = 0;
                gameState.endlessMode.buffStats[stat] += buff.effect.all;
            });
        } else {
            gameState.endlessMode.buffStats[key] += buff.effect[key];
        }
    });
    recalculateStats();
}
function showEndlessSpecialReward(options = {}){
    const floor = gameState.endlessMode.currentFloor;
    const rewards = [
        {type:'equipment',name:'史詩裝備',icon:'⚔️',chance:0.4},
        {type:'shards',name:'大量碎片',icon:'💎',chance:0.3},
        {type:'gold',name:'大量金幣',icon:'💰',chance:0.2},
        {type:'materials',name:'強化材料',icon:'🔨',chance:0.1}
    ];
    const roll = Math.random();
    let cumulativeChance = 0;
    const selectedReward = rewards.find(reward => {
        cumulativeChance += reward.chance;
        return roll < cumulativeChance;
    }) || rewards[rewards.length - 1];
    let rewardAmount = 0;
    let rewardText = '';
    if(selectedReward.type === 'equipment'){
        const item = generateItem('normal', 'epic', Math.random, getPlayerEquipmentDropContext());
        if(item && addToInventory(item)){
            rewardText = `獲得裝備：${item.name}`;
            recordEquipmentObtained(item);
        } else {
            rewardAmount = Math.floor(5000 * (1 + floor * 0.1));
            gameState.player.gold += rewardAmount;
            rewardText = `背包已滿，獲得 ${rewardAmount} 金幣補償`;
        }
    } else if(selectedReward.type === 'shards'){
        rewardAmount = Math.floor(100 + floor * 5);
        gameState.player.shards += rewardAmount;
        rewardText = `獲得 ${rewardAmount} 碎片`;
    } else if(selectedReward.type === 'gold'){
        rewardAmount = Math.floor(10000 * (1 + floor * 0.1));
        gameState.player.gold += rewardAmount;
        rewardText = `獲得 ${rewardAmount.toLocaleString()} 金幣`;
    } else if(selectedReward.type === 'materials'){
        if(!gameState.materials) gameState.materials = {enhanceStone:0,reforgeStone:0};
        const enhanceStone = Math.floor(20 + floor * 2);
        const reforgeStone = Math.floor(10 + floor);
        gameState.materials.enhanceStone += enhanceStone;
        gameState.materials.reforgeStone += reforgeStone;
        rewardText = `獲得 ${enhanceStone} 強化石、${reforgeStone} 重鑄石`;
    }
    addLog('無盡模式',`🎁 第 ${floor} 層特殊獎勵：${selectedReward.icon} ${rewardText}`);
    if(options.native)return {type:selectedReward.type,name:selectedReward.name,text:rewardText};
    updateUI();
    saveGame();
    setTimeout(() => {
        if(floor % 20 === 0){
            showEndlessBuffSelection();
        } else {
            advanceEndlessFloor();
        }
    }, 1500);
}
function closeEndlessModal(){
    const modal = document.getElementById('endless-mode-modal');
    if(modal){
        modal.classList.remove('active');
        modal.style.display = 'none';
    }
}
function updateEndlessModal(){
    if(!gameState.endlessMode) return;
    const highestFloor = gameState.endlessMode.highestFloor || 0;
    const checkpoint = gameState.endlessMode.checkpoint || 1;
    const buffCount = (gameState.endlessMode.buffs || []).length;
    const totalRuns = gameState.endlessMode.stats?.totalRuns || 0;
    const totalFloors = gameState.endlessMode.stats?.totalFloors || 0;
    const averageFloor = totalRuns > 0 ? Math.floor(totalFloors / totalRuns) : 0;
    const el = id => document.getElementById(id);
    if(el('endless-highest-floor')) el('endless-highest-floor').textContent = highestFloor;
    if(el('endless-average-floor')) el('endless-average-floor').textContent = averageFloor;
    if(el('endless-checkpoint')) el('endless-checkpoint').textContent = checkpoint;
    if(el('endless-buff-count')) el('endless-buff-count').textContent = buffCount;
    if(el('endless-total-runs')) el('endless-total-runs').textContent = totalRuns;
    if(el('endless-continue-btn')){
        el('endless-continue-btn').style.display = checkpoint > 1 ? 'block' : 'none';
    }
    if(el('endless-buffs-list') && buffCount > 0){
        const buffsList = el('endless-buffs-list');
        buffsList.innerHTML = (gameState.endlessMode.buffs || []).map(buff => 
            `<div style="padding:8px;background:rgba(255,215,0,0.1);border-radius:5px;margin:5px 0;">
                ${buff.icon} <strong>${buff.name}</strong> - ${buff.desc}
            </div>`
        ).join('');
        el('endless-buffs-display').style.display = 'block';
    }
}
function abandonEndlessChallenge(){
    cancelEndlessBattle();
    
    // 標記為失敗
    if(gameState.endlessMode && gameState.endlessMode.active){
        gameState.endlessMode.active = false;
        gameState.endlessMode.todayFailed = true;
        
        // 更新最高層數記錄
        const currentFloor = gameState.endlessMode.currentFloor || gameState.endlessMode.floor || 1;
        const highestClearedFloor = Math.max(0, currentFloor - 1);
        if(highestClearedFloor > (gameState.endlessMode.highestFloor || 0)){
            gameState.endlessMode.highestFloor = highestClearedFloor;
        }
        
        // 重置連勝
        if(gameState.stats) gameState.stats.currentWinStreak = 0;
        
        // 顯示失敗視窗
        showEndlessDefeatWindow();
    } else {
        // 如果不在挑戰中，直接關閉
        closeEndlessChallengeModal();
    }
}

function closeEndlessChallengeModal(){
    cancelEndlessBattle();
    
    // 隱藏所有相關模態視窗
    const modals = ['endless-challenge-modal', 'endless-reward-modal', 'endless-defeat-modal'];
    modals.forEach(id => {
        const modal = document.getElementById(id);
        if(modal){
            modal.style.display = 'none';
            modal.classList.remove('active');
        }
    });
    
    // 如果是中途退出（不是戰敗），保持進度
    if(gameState.endlessMode.active && !gameState.endlessMode.todayFailed){
        // 保存當前進度，下次可以繼續
        gameState.endlessMode.active = false;
    }
    
    // 恢復玩家HP到滿血
    gameState.player.hp = gameState.player.maxHp;
    
    // 更新UI
    if(typeof updateUI === 'function') updateUI();
    
    saveGame();
}
