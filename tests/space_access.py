"""Opt in to an already approved family session for local scene tests only."""
def linked(page):
    script="""() => {FarmTogether.familyActive=()=>true;}"""
    page.evaluate(script)
    page.add_init_script("if(window===top)window.addEventListener('load',"+script+");")
