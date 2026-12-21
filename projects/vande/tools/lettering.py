import uharfbuzz as hb,json
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
out={}
for key,line in enumerate(['ಕ್ರಾಂತಿವೀರ ಸಂಗೊಳ್ಳಿ ರಾಯಣ್ಣ','(ಬೆಂಗಳೂರು)','SOUTH WESTERN RAILWAY','क्रांतिवीर संगोल्लि रायण्णा','(बेंगलुरु)','IR','KRANTIVIRA SANGOLLI RAYANNA','(BENGALURU)','KSR','I','Bengaluru','ಕ್ರಾಂತಿವೀರ ಸಂಗೊಳ್ಳಿ ರಾಯಣ್ಣ   (ಬೆಂಗಳೂರು ನಿಲ್ದಾಣ)','क्रांतिवीर संगोल्लि रायण्णा   (बेंगलुरु स्टेशन)','KRANTIVIRA SANGOLLI RAYANNA    (BENGALURU STATION)','वंदे भारत','SLEEPER','MAKE IN INDIA','मुंबई','MUMBAI']):
 file='/System/Library/Fonts/Supplemental/'+('Kannada Sangam MN.ttc' if key in [0,1,11] else 'Devanagari Sangam MN.ttc' if key in [3,4,12,14,17] else 'Arial Bold.ttf')
 font=TTFont(file,fontNumber=0);gs=font.getGlyphSet()
 f=hb.Font(hb.Face(open(file,'rb').read()));buf=hb.Buffer();buf.add_str(line);buf.guess_segment_properties();hb.shape(f,buf)
 x=0;paths=[]
 for i,p in zip(buf.glyph_infos,buf.glyph_positions):
  pen=SVGPathPen(gs,ntos=lambda v:str(round(v)))
  gs[font.getGlyphName(i.codepoint)].draw(TransformPen(pen,(1,0,0,-1,x+p.x_offset,-p.y_offset)))
  if pen.getCommands():paths.append(pen.getCommands())
  x+=p.x_advance
 out[key]=paths
json.dump(out,open('lettering.json','w'))
