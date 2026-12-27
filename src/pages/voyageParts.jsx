// 항차 화면 딸린 조각 여섯의 문패 — 속 훅을 한 번 부르고 옛·새 그림을 고른다. 고르기(VoyageNu)는 VoyagePage 가 담아 주고, 없이 부르면 옛 그림.
//   그림은 훅 없는 함수라 그대로 부른다 — 화면을 바꿔도 같은 자리의 고른 칩·찾던 글·편 줄이 남는다.
import React from 'react';
import useListTab from '../voyage/useListTab.js';
import useLoloTab from '../voyage/useLoloTab.js';
import useAnswer from '../voyage/useAnswer.js';
import useEseal from '../voyage/useEseal.js';
import useForecast from '../voyage/useForecast.js';
import useHistory from '../voyage/useHistory.js';
import { ListOld, LoloOld, AnswerOld, EsealOld, ForecastOld, HistoryOld } from '../old/index.js';
import { ListNew, LoloNew, AnswerNew, EsealNew, ForecastNew, HistoryNew } from '../new/index.js';

export const VoyageNu = React.createContext(false);

export function ListTab(p) {
  const nu = React.useContext(VoyageNu);
  const v = useListTab(p);
  const V = nu ? (ListNew || ListOld) : (ListOld || ListNew);
  return V({ ...v, InlineAnswerCard });
}

export function LoloTab(p) {
  const nu = React.useContext(VoyageNu);
  const v = useLoloTab(p);
  const V = nu ? (LoloNew || LoloOld) : (LoloOld || LoloNew);
  return V({ ...v, InlineAnswerCard });
}

export function InlineAnswerCard(p) {
  const nu = React.useContext(VoyageNu);
  const v = useAnswer(p);
  if (!v) return null;
  const V = nu ? (AnswerNew || AnswerOld) : (AnswerOld || AnswerNew);
  return V(v);
}

export function EsealRangeCard(p) {
  const nu = React.useContext(VoyageNu);
  const v = useEseal(p);
  const V = nu ? (EsealNew || EsealOld) : (EsealOld || EsealNew);
  return V(v);
}

export function ForecastCard(p) {
  const nu = React.useContext(VoyageNu);
  const v = useForecast(p);
  if (!v) return null;
  const V = nu ? (ForecastNew || ForecastOld) : (ForecastOld || ForecastNew);
  return V(v);
}

export function WorkReportHistory(p) {
  const nu = React.useContext(VoyageNu);
  const v = useHistory(p);
  if (!v) return null;
  const V = nu ? (HistoryNew || HistoryOld) : (HistoryOld || HistoryNew);
  return V(v);
}

export const voyageParts = { ListTab, LoloTab, InlineAnswerCard, EsealRangeCard, ForecastCard, WorkReportHistory };
