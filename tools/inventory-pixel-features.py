"""Read source entry points; produce an auditable feature inventory, not gameplay evidence."""
from html.parser import HTMLParser
from pathlib import Path
import hashlib
import json
import re

ROOT = Path(__file__).resolve().parents[1]

# Exact modal-to-matrix references; the matrix remains the single planning source.
MODAL_GROUPS = {
    '背包、容量、道具使用': ['bag'],
    '穿脫、主副手／雙手': ['equipment'],
    '重鑄／詞條鎖定': ['reforge-lock'],
    '十區與世界總覽': ['region'],
    '一般商店／恢復品': ['shop'],
    '裝備分解': ['salvage'],
    '碎片商店': ['shard-shop'],
    '操作說明／快捷鍵': ['how-to-play'],
    '迭代與保留項目': ['iteration'],
    '技能管理、重置卷軸': ['skill-selection', 'skill-reset'],
    '天賦': ['talents'],
    '碎片總覽／兌換': ['shard-exchange'],
    '套裝收藏': ['reincarnation-set'],
    '每日任務及刷新': ['daily-quests'],
    '圖鑑及收集獎勵': ['codex'],
    '稱號、欄位、系列套裝': ['titles', 'title-replacement'],
    '一般副本五種五難度': ['dungeons', 'dungeon-detail', 'dungeon-result'],
    '無盡塔／檢查點／結算': ['endless-mode', 'endless-challenge', 'endless-reward', 'endless-defeat'],
    '隨從招募、上陣、養成': ['companion'],
    '五行七十五層': ['zodiac-temple', 'zodiac-realm'],
    '五行商人、圖鑑、怪物詳情': ['zodiac-merchant', 'zodiac-codex', 'zodiac-monster-detail'],
    '靈獸、蛋、餵養、進化': ['pet'],
    '卡牌裝備、升級、融合、分解': ['card'],
    '修煉境界／道行': ['cultivation'],
    '突破／渡劫／高階境界': ['tribulation'],
    '離線收益／待領清單': ['offline-rewards'],
    '自動裝備／自動分解': ['auto-equip'],
    '角色與詳細屬性': ['character', 'stats'],
    '裝備／隨從／靈獸／卡牌展示': ['equipment-display', 'companion-display', 'card-display', 'pet-display'],
    '賭博商人': ['gambler'],
    '主流派／共鳴': ['build-archetype'],
}


def matrix_features():
    fields = ['feature', 'originalEntry', 'plannedEntry', 'gateSource', 'saveDomain', 'phaseAndStatus']
    rows = []
    for number, line in enumerate((ROOT / 'docs/PHASE1_FEATURE_MATRIX.md').read_text(encoding='utf-8').splitlines(), 1):
        values = [cell.strip() for cell in line.strip('|').split('|')]
        if line.startswith('| ') and len(values) == 6 and values[0] != '功能':
            rows.append(dict(zip(fields, values), matrixLine=number))
    return rows


class ModalInventory(HTMLParser):
    def __init__(self):
        super().__init__()
        self.modals = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if 'modal' in attrs.get('class', '').split() and attrs.get('id'):
            self.modals.append({'id': attrs['id'], 'file': 'index.html', 'line': self.getpos()[0]})


def main():
    paths = [ROOT / 'index.html', *sorted((ROOT / 'js').glob('*.js'))]
    handlers, sources = [], []
    for path in paths:
        data = path.read_text(encoding='utf-8')
        relative = path.relative_to(ROOT).as_posix()
        sources.append({'file': relative, 'sha256': hashlib.sha256(path.read_bytes()).hexdigest()})
        # Keep whole source lines for literal handlers, capped to avoid giant minified lines.
        for number, line in enumerate(data.splitlines(), 1):
            for match in re.finditer(r'''on(?:click|change|input|submit|keydown|pointerdown)\s*=\s*(["'])(.*?)\1''', line):
                handlers.append({'file': relative, 'line': number, 'kind': 'inline', 'expression': match.group(2), 'status': 'source-inspected; gameplay acceptance pending'})
            for match in re.finditer(r'''(?:\.on(?:click|change|input)\s*=\s*|addEventListener\(\s*["']([^"']+)["']\s*,)([^;\n]{1,160})''', line):
                handlers.append({'file': relative, 'line': number, 'kind': 'listener', 'event': match.group(1) or 'property', 'expression': match.group(2), 'status': 'source-inspected; gameplay acceptance pending'})
    parser = ModalInventory()
    parser.feed((ROOT / 'index.html').read_text(encoding='utf-8'))
    features = matrix_features()
    feature_index = {row['feature']: row for row in features}
    modal_features = {f'{modal}-modal': feature for feature, modals in MODAL_GROUPS.items() for modal in modals}
    for modal in parser.modals:
        feature = modal_features[modal['id']]
        modal['feature'] = feature
        modal['matrixLine'] = feature_index[feature]['matrixLine']
    result = {'phase': 2, 'description': 'Static entry inventory. Includes dynamically generated markup literals; not proof of feature functionality. Map runtime and new village acceptance are recorded separately.',
              'matrix': 'PHASE1_FEATURE_MATRIX.md', 'features': features, 'sources': sources, 'modals': parser.modals, 'handlers': handlers}
    target = ROOT / 'docs/PHASE1_ENTRY_INVENTORY.json'
    target.write_text(json.dumps(result, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(f'Inventory: {len(sources)} sources, {len(parser.modals)} modals, {len(handlers)} event entries')


if __name__ == '__main__':
    main()
