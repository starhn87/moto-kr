import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const { models } = JSON.parse(readFileSync(new URL('../data/models.json', import.meta.url), 'utf8'));

const ownersOf = (vehNm, vehType) => [
  ...new Set(
    models
      .filter((model) =>
        model.certifications.some(
          (certification) => certification.vehNm === vehNm && (!vehType || certification.vehType === vehType),
        ),
      )
      .map((model) => model.nameKo),
  ),
];

// 토큰 포함 매칭이나 넓은 별칭이 옆 모델의 인증을 가져갔던 실제 사례를 고정한다.
const cases = [
  ['GSX-S1000S', 'DG', '스즈키 카타나'],
  ['GSX-S1000SRQ', 'EK', '스즈키 카타나'],
  ['GSX-S1000TRQ', 'EK', '스즈키 GSX-S1000GT'],
  ['GSX-S1000X', 'EK', '스즈키 GSX-S1000GX'],
  ['GSX-S1000RQ', 'EK', '스즈키 GSX-S1000'],
  ['DR-Z400S', 'ER', '스즈키 DR-Z4S'],
  ['DR-Z400SM', 'ER', '스즈키 DR-Z4SM'],
  ['MT09TRA', 'RN29', '야마하 트레이서900'],
  ['MT-09TRA', 'RN43', '야마하 트레이서900'],
  ['MT09TRA', 'RN57', '야마하 트레이서900'],
  ['CB500XA', 'PC64', '혼다 CB500X'],
  ['CB500XA', 'PC72', '혼다 NX500'],
  ['CB500XAC', 'PC72', '혼다 NX500'],
  ['CMX1100D2', undefined, '혼다 레블1100T'],
  ['CMX1100D3', undefined, '혼다 레블1100'],
  ['CRF250L', 'MD38', '혼다 CRF250L'],
  ['CRF250RLA', 'MD44', '혼다 CRF250 랠리'],
  ['BMW K 1600 B Grand America', undefined, 'BMW K1600그랜드아메리카'],
  ['BMW R1200 RnineT', '0A06', 'BMW R나인T'],
  ['MIRAGE', 'GV250N', '효성 미라쥬250'],
  ['미라쥬', '지브이250엔', '효성 미라쥬250'],
  ['미라주', 'GV250DR', '효성 미라쥬250'],
  ['미라주', 'GV125S', '효성 미라쥬125'],
  ['JOYMAX Z', 'LW30W1', 'SYM 조이맥스Z300'],
  ['몬스터S', undefined, '맥모터스 몬스터S'],
  ['딜리버리125', 'BK8', 'TGB 딜리버리125'],
  ['Harley-Davidson FXRST', 'FXRST', '할리데이비슨 로우라이더 엘 디아블로'],
];

for (const [vehNm, vehType, expected] of cases) {
  test(`${vehNm}${vehType ? `@${vehType}` : ''} 인증은 ${expected}에만 연결한다`, () => {
    assert.deepEqual(ownersOf(vehNm, vehType), [expected]);
  });
}

test('전기 모델과 내연기관 인증을 섞지 않는다', () => {
  const mixed = models.flatMap((model) =>
    model.certifications
      .filter((certification) => certification.fuel && /전기/.test(certification.fuel) !== model.electric)
      .map((certification) => `${model.nameKo}: ${certification.vehNm} (${certification.fuel})`),
  );
  assert.deepEqual(mixed, []);
});
