"""Árbol de problemas y cronograma. Texto exacto y calendario a partir de study.js."""
import json
import sys
from datetime import date, timedelta
from render_diagrams import Sheet, INK, GREEN, LINE, SAGE, BORDER, GRAY


def problem_tree():
    s=Sheet(1800,1250,'Árbol de problemas · Asikuy','Relación entre las causas, el problema central y sus efectos.','11')
    centers=[340,900,1460]
    s.text(80,230,'EFECTOS',23,True,color=GRAY,anchor='left')
    effects=[['Citas que se cruzan','para un paciente','o un odontólogo'],['Información de agenda','que no refleja','los últimos cambios'],['Demoras al consultar','o verificar los datos','de una cita']]
    causes=[['Datos del paciente','registrados sin','una verificación'],['Horarios asignados','sin revisar','la disponibilidad'],['Cambios de una cita','sin seguimiento','del registro']]
    for x,text in zip(centers,effects):
        s.roundrect((x-235,285,x+235,445),18,'#f0f2fb',GREEN,3)
        s.text(x,365,text,30,True)
    s.text(80,505,'PROBLEMA QUE ESTUDIAMOS',23,True,color=GRAY,anchor='left')
    s.roundrect((365,550,1435,710),20,'#e0f4f7',GREEN,3)
    s.text(900,630,['Dificultad para mantener una agenda','de citas consistente'],39,True)
    for x in centers:s.flow([(900,550),(900,490),(x,490),(x,445)] if x!=900 else [(900,550),(900,445)])
    s.text(80,785,'CAUSAS',23,True,color=GRAY,anchor='left')
    for x,text in zip(centers,causes):
        s.roundrect((x-235,860,x+235,1020),18,'#f2f8fc',GREEN,3)
        s.text(x,940,text,30,True)
        s.flow([(x,860),(x,755),(900,755),(900,710)] if x!=900 else [(900,860),(900,710)])
    s.text(900,1080,'Causas → problema central → efectos.',27,color=GRAY)
    s.footer('Estudio del proyecto · Sistema de Gestión de Citas y Pacientes.')
    s.save('arbol-problemas')


def gantt(plan):
    s=Sheet(1800,1250,'Cronograma de actividades · Asikuy','Organización del trabajo hasta la entrega final.','12')
    start=date(2026,10,27);end=date(2026,12,8)
    days=(end-start).days+1
    left,right=550,1720
    step=(right-left)/days
    def x(d):return left+(d-start).days*step
    for col,offset in enumerate([0,6,13,20,27,34,42]):
        following=[6,13,20,27,34,42,43][col]
        xx=left+offset*step
        if col%2==0:s.roundrect((xx,330,left+following*step,1060),0,'#f4f8fd',None)
        s.line([(xx,320),(xx,1060)],BORDER,1)
        d=start+timedelta(days=offset)
        s.text(xx+5,285,d.strftime('%d/%m'),22,color=GRAY,anchor='left')
    s.text(left,230,'CALENDARIO 2026',24,True,color=GREEN,anchor='left')
    s.text(75,285,'ACTIVIDAD',24,True,color=GREEN,anchor='left')
    for index,item in enumerate(plan):
        yy=375+index*100
        s.text(80,yy,item['id'],27,True,color=GREEN,anchor='left')
        s.text(130,yy,item['short'],27,True,anchor='left')
        s.line([(70,yy+49),(1720,yy+49)],BORDER,1)
        a=date.fromisoformat(item['start']);b=date.fromisoformat(item['end'])
        xx=x(a);w=max(step,(b-a).days*step+step)
        if index==6:
            mid=xx+step/2
            s.draw.polygon([s.box(p) for p in [(mid,yy-20),(mid+20,yy),(mid,yy+20),(mid-20,yy)]],fill=GREEN)
        else:
            fill=GREEN if item['status']=='Realizado' else '#8dd6df'
            s.roundrect((xx+2,yy-20,xx+w-2,yy+20),8,fill,None)
    now=x(date(2026,10,29))+step/2
    s.line([(now,318),(now,1060)],GREEN,2,True)
    s.label(now+10,1090,'29 oct · revisión actual',22)
    s.roundrect((75,1115,101,1136),4,GREEN,None)
    s.text(116,1127,'Realizado',22,color=GRAY,anchor='left')
    s.roundrect((370,1115,396,1136),4,'#8dd6df',None)
    s.text(411,1127,'Programado',22,color=GRAY,anchor='left')
    s.text(900,1127,'◆  8 de diciembre: entrega y defensa',22,color=GRAY,anchor='left')
    s.footer('Plan de trabajo · Análisis y Diseño de Sistemas · Asikuy.')
    s.save('cronograma')


if __name__=='__main__':
    plan=json.load(sys.stdin)
    problem_tree()
    gantt(plan)
