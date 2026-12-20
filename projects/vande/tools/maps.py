from PIL import Image
import glob,os,sys
for p in glob.glob(sys.argv[1]+'/*_color.tga'):
 im=Image.open(p)
 im.thumbnail((2048,2048))
 im.save(sys.argv[2]+'/'+os.path.basename(p).replace('_color.tga','.webp'),quality=93)
for p in glob.glob(sys.argv[1]+'/*_normal.tga'):
 im=Image.open(p).convert('RGB')
 im.thumbnail((1536,1536))
 im.save(sys.argv[2]+'/'+os.path.basename(p).replace('.tga','.webp'),quality=94)
