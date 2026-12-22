import json,subprocess,concurrent.futures
def check(d):
 print(d['id'],subprocess.run(['curl','-sL','--max-time','18','-o','/dev/null','-w','%{http_code} %{content_type}',d['url']],capture_output=True,text=True).stdout,flush=True)
ds=json.load(open('src/data/metadata.json'))['datasets']+json.load(open('src/data/qadirin_summary.json'))['newDatasets']
with concurrent.futures.ThreadPoolExecutor(max_workers=3) as e:list(e.map(check,ds+[dict(id='HCP',url='https://www.hcp.ma/file/247343'),dict(id='licence',url='https://opendatacommons.org/licenses/odbl/'),dict(id='khadamaty',url='https://khadamaty.social.gov.ma')]))
