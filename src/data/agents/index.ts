import rina from "./support/alexandrina_sebastiane.json"; //ok
import alice from "./anomaly/alice_thymefield.json"; //ok
import anby from "./stun/anby_demara.json"; //ok
import anton from "./attack/anton_ivanov.json"; //ok
import harumasa from "./attack/asaba_harumasa.json"; //ok
import aria from "./anomaly/aria.json"; //ok
import astra from "./support/astra_yao.json"; //ok
import banyue from "./rupture/banyue.json"; //ok
import ben from "./defense/ben_bigger.json"; //ok
import billy from "./attack/billy_kid.json"; //ok
import burnice from "./anomaly/burnice_white.json"; //ok
import caesar from "./defense/caesar_king.json"; //ok
import cissia from "./attack/cissia.json"; //ok
import corin from "./attack/corin_wickes.json"; //ok
import claret from "./armorer/claret_flint.json";
import dialyn from "./stun/dialyn.json"; //ok
import ellen from "./attack/ellen_joe.json"; //ok
import evelyn from "./attack/evelyn_chevalier.json"; //ok
import grace from "./anomaly/grace_howard.json"; //ok
import miyabi from "./anomaly/hoshimi_miyabi.json"; //ok
import hugo from "./attack/hugo_vlad.json"; //ok
import jane from "./anomaly/jane_doe.json"; //ok
import fufu from "./stun/ju_fufu.json"; //ok
import koleda from "./stun/koleda_belobog.json"; //ok
import manato from "./rupture/komano_manato.json"; //ok
import lighter from "./stun/lighter.json"; //ok
import lucia from "./support/lucia_elowen.json"; //ok
import lucy from "./support/luciana_de_montefio.json"; //ok
import nangong_yu from "./stun/nangong_yu.json"; //ok
import nekomata from "./attack/nekomiya_mana.json"; //ok
import nicole from "./support/nicole_demara.json"; //ok
import norma from "./stun/norma_hollowell.json";
import orphie from "./attack/orphie_and_magus.json"; //ok
import pan from "./defense/pan_yinhu.json"; //ok
import piper from "./anomaly/piper_wheel.json"; //ok
import phoenix from "./anomaly/phoenix_reffaella.json";
import promeia from "./anomaly/promeia.json"; //ok
import pulchra from "./stun/pulchra_fellini.json"; //ok
import pyrois from "./attack/pyrois.json"; //ok
import qingyi from "./stun/qingyi.json"; //ok
import remielle from "./anomaly/remielle_dan.json";
import robin from "./defense/robin.json";
import roxy from "./stun/roxy_ifrita_pryce.json";
import seed from "./attack/seed.json"; //ok
import seth from "./defense/seth_lowell.json"; //ok
import sigrid from "./attack/sigrid_de_lazur.json";
import sanby from "./attack/soldier_0_anby.json"; //ok
import severian from "./attack/severian_lowell.json";
import soldier_11 from "./attack/soldier_11.json"; //ok
import soukaku from "./support/soukaku.json"; //ok
import sunbringer from "./armorer/sunbringer.json";
import silly from "./rupture/starlight_billy_kid.json"; //ok
import sunna from "./support/sunna.json"; //ok
import trigger from "./stun/trigger.json"; //ok
import yanagi from "./anomaly/tsukishiro_yanagi.json"; //ok
import yuzuha from "./support/ukinami_yuzuha.json"; //ok
import velina from "./anomaly/velina_airgid.json"; //ok
import vivian from "./anomaly/vivian_banshee.json"; //ok
import lycaon from "./stun/von_lycaon.json"; //ok
import ye_shunguang from "./attack/ye_shunguang.json"; //ok
import yidhari from "./rupture/yidhari_murphy.json"; //ok
import yixuan from "./rupture/yixuan.json"; //ok
import zhao from "./defense/zhao.json"; //ok
import zhu_yuan from "./attack/zhu_yuan.json"; //ok

//import test_a from "./test_a.json";
//import test_b from "./test_b.json";
//import test_c from "./test_c.json";
import type { Agent } from "@/types/Agent";

export const agents: Agent[] = [
  alice as Agent, //✅
  anby as Agent, //✅
  anton as Agent, //✅
  harumasa as Agent, //✅
  aria as Agent, //✅ //NEEDS ABLOOM
  astra as Agent, //✅
  banyue as Agent, //✅
  ben as Agent, //✅
  billy as Agent, //✅
  burnice as Agent, //✅ //ABLOOM DONE
  caesar as Agent, //✅
  cissia as Agent, //✅
  corin as Agent, //✅
  claret as Agent,
  dialyn as Agent, //✅
  ellen as Agent, //✅
  evelyn as Agent, //✅
  grace as Agent, //✅ //ABLOOM DONE
  miyabi as Agent, //✅
  hugo as Agent, //✅
  jane as Agent, //✅
  fufu as Agent, //✅
  koleda as Agent, //✅
  manato as Agent, //✅
  lighter as Agent, //✅
  lucia as Agent, //✅
  lucy as Agent, //✅
  nangong_yu as Agent, //✅ //ABLOOM DONE
  lycaon as Agent, //✅
  nekomata as Agent, //✅
  nicole as Agent, //✅
  norma as Agent, //✅
  orphie as Agent, //✅
  pan as Agent, //✅
  piper as Agent, //✅
  phoenix as Agent, //ABLOOM DONE
  promeia as Agent, //✅ //ABLOOM DONE
  pulchra as Agent, //✅
  pyrois as Agent, //✅
  qingyi as Agent, //✅
  remielle as Agent, //✅
  robin as Agent,
  rina as Agent, //✅
  roxy as Agent,
  seed as Agent, //✅
  seth as Agent, //✅  NOTE: M6 needs in game testing?
  sigrid as Agent, //✅
  sanby as Agent, //✅
  severian as Agent,
  soldier_11 as Agent, //✅
  soukaku as Agent, //✅
  sunbringer as Agent,
  silly as Agent, //✅
  sunna as Agent, //✅
  trigger as Agent, //✅
  yanagi as Agent, //✅
  yuzuha as Agent, //✅
  velina as Agent, //✅ //FALTA ABLOOM DE Core Passive: Breeze in Bloom
  vivian as Agent, //✅ //NEEDS ABLOOM
  ye_shunguang as Agent, //✅
  yidhari as Agent, //✅
  yixuan as Agent, //✅
  zhao as Agent, //✅
  zhu_yuan as Agent, //✅

  //test_a as Agent,
  //test_b as Agent,
  //test_c as Agent,
];
