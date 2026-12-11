"""Explicit HDR input conversion for SDR social-video delivery; never add a vignette."""
HDR_TRANSFERS = {'arib-std-b67', 'smpte2084'}
HDR_TO_SDR = 'zscale=t=linear:npl=100,format=gbrpf32le,zscale=p=bt709,tonemap=tonemap=hable:desat=1,zscale=t=bt709:m=bt709:r=tv,format=yuv420p'
EDITORIAL_GRADE = 'colorbalance=rs=-0.008:bs=0.008:rm=-0.025:bm=0.016:rh=-0.035:bh=0.02:pl=1,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,eq=saturation=0.90:contrast=1.025:brightness=-0.004,unsharp=5:5:0.35:3:3:0'

def colour_filter(stream, grade=''):
    """Preserve ordinary SDR; tone-map tagged HDR exactly once before the authored grade."""
    if stream.get('color_transfer') not in HDR_TRANSFERS or 'zscale=t=linear' in grade:
        return grade
    if stream.get('color_primaries') not in ('bt2020','bt709'):
        raise ValueError('HDR source has unknown primaries; inspect before grading')
    return ',' + HDR_TO_SDR + grade
