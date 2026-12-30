function rasrMarketState(p,e50,e200){const up=p>=e50,long=e50>=e200;return {up,long,state:up?(long?'強気相場':'改善中'):(long?'悪化中':'弱気相場'),tone:up?(long?'sg':'sb'):(long?'sy':'sr'),count:long?(up?1:3):0};}
