const exporting=process.env.STUDIO_EXPORT==='1'
export default {
 devIndicators:false,outputFileTracingRoot:process.cwd(),
 ...(exporting?{output:'export',trailingSlash:true,distDir:'build-static',images:{unoptimized:true}}:{})
}
