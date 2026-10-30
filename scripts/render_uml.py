"""Ejemplos UML del proyecto; las imágenes conservan etiquetas revisables."""
from math import atan2,cos,sin
from render_diagrams import Sheet,INK,GREEN,LINE,SAGE,PALE,BORDER


def actor(s,x,y,name):
    s.draw.ellipse(s.box((x-25,y-110,x+25,y-60)),outline=GREEN,width=6)
    s.line([(x,y-60),(x,y+45)],GREEN,3)
    s.line([(x-60,y-25),(x+60,y-25)],GREEN,3)
    s.line([(x,y+45),(x-50,y+115)],GREEN,3)
    s.line([(x,y+45),(x+50,y+115)],GREEN,3)
    s.text(x,y+155,name,29,True)


def casos():
    s=Sheet(1800,1510,'Casos de uso · Asikuy','Funciones del sistema según el usuario.','07')
    s.roundrect((480,205,1370,1330),18,'#fbfcff',BORDER,3)
    s.text(925,250,'Sistema de Gestión de Citas y Pacientes',32,True)
    actor(s,180,470,'Recepción');actor(s,1600,650,'Odontólogo');actor(s,180,1120,'Administración')
    names=[('Gestionar pacientes',365),('Gestionar citas',535),('Consultar agenda',705),('Registrar atención',875),('Gestionar horarios',1045),('Generar reportes',1215)]
    for title,y in names:
        s.draw.ellipse(s.box((650,y-55,1200,y+55)),fill='#ecf6fb',outline=GREEN,width=6)
        s.text(925,y,title,31,True)
    for y in [365,535,705]:s.line([(240,445),(520,445),(520,y),(650,y)])
    for y in [705,875]:s.line([(1540,625),(1300,625),(1300,y),(1200,y)])
    for y in [1045,1215]:s.line([(240,1095),(430,1095),(430,y),(650,y)])
    s.footer('Los actores están fuera del sistema; cada óvalo representa una función que necesitan usar.')
    s.save('casos-uso')


def clases():
    s=Sheet(1800,1650,'Diagrama de clases · Asikuy','Modelo conceptual: atributos, operaciones y asociaciones.','08')
    def card(x,y,w,title,attrs,ops):
        h=83+len(attrs)*42+30+len(ops)*42
        s.roundrect((x,y,x+w,y+h),13,'#fafcff',GREEN,3)
        s.roundrect((x+3,y+3,x+w-3,y+65),10,SAGE,None)
        s.text(x+w/2,y+35,title,32,True)
        for i,a in enumerate(attrs):s.text(x+24,y+96+i*42,a,27,anchor='left')
        split=y+81+len(attrs)*42
        s.line([(x,split),(x+w,split)],BORDER,2)
        for i,o in enumerate(ops):s.text(x+24,split+35+i*42,o,27,anchor='left')
        return h
    card(60,260,440,'Paciente',['idPaciente','nombres','teléfono'],['actualizarDatos()'])
    card(650,520,500,'Cita',['idCita','inicio','fin','estado'],['confirmar()','reprogramar()','cancelar()'])
    odh=card(1300,260,440,'Odontólogo',['idOdontólogo','nombre','activo'],['consultarAgenda()'])
    card(60,1100,440,'Usuario',['idUsuario','nombre','rol'],['tienePermiso(acción)'])
    card(1300,1100,440,'Horario',['fecha','horaInicio','horaFin'],['contiene(inicio, fin)'])
    for points in [[(500,410),(575,410),(575,630),(650,630)],[(1300,410),(1225,410),(1225,630),(1150,630)],[(500,1260),(575,1260),(575,850),(650,850)],[(1520,260+odh),(1520,1100)]]:s.line(points)
    for x,y,t in [(530,380,'1'),(605,600,'0..*'),(1270,380,'1'),(1195,600,'0..*'),(530,1230,'1'),(605,820,'0..*'),(1565,680,'1'),(1575,1050,'0..*')]:s.label(x,y,t,28)
    s.text(900,1430,'La cita relaciona al paciente y al odontólogo. El usuario registra la cita.',28,color=LINE)
    s.footer('Parte superior: clase · Parte central: atributos · Parte inferior: operaciones.')
    s.save('clases')


def secuencia():
    s=Sheet(1800,1750,'Diagrama de secuencia · Registrar cita','Mensajes entre recepción, la agenda, el servicio y los datos.','09')
    xs=[210,650,1090,1530]
    for x,name in zip(xs,['Recepción','Agenda','Servicio de citas','Datos']):
        s.entity(x-160,215,320,90,name,30)
        s.line([(x,305),(x,1550)],'#8c9ec1',2,True)
    def msg(x1,x2,y,title,reply=False):
        s.line([(x1,y),(x2,y)],LINE,3,reply)
        direction=1 if x2>x1 else -1
        if reply:
            s.line([(x2-direction*15,y-8),(x2,y),(x2-direction*15,y+8)],LINE,3)
        else:
            s.draw.polygon([s.box(p) for p in [(x2,y),(x2-direction*16,y-8),(x2-direction*16,y+8)]],fill=LINE)
        offset=54 if isinstance(title,list) and len(title)>1 else 33
        s.label((x1+x2)/2,y-offset,title,26)
    msg(210,650,415,'1. Completar solicitud')
    msg(650,1090,545,'2. Registrar cita')
    msg(1090,1530,680,['3. Consultar paciente,','horarios y citas'])
    msg(1530,1090,815,'4. Resultado de validación',True)
    s.roundrect((80,900,1700,1510),0,None,BORDER,3)
    s.entity(80,900,100,55,'alt',26)
    s.label(385,945,'[datos y horario válidos]',25)
    msg(1090,1530,1035,'5. Guardar cita pendiente')
    msg(1530,1090,1130,'6. Cita registrada',True)
    msg(1090,650,1220,'7. Confirmación',True)
    msg(650,210,1290,'8. Mostrar confirmación',True)
    s.line([(80,1325),(1700,1325)],BORDER,2)
    s.label(400,1360,'[datos inválidos u horario ocupado]',25)
    msg(1090,650,1430,'5. Motivo del rechazo',True)
    msg(650,210,1490,'6. Mostrar el motivo',True)
    s.footer('El tiempo avanza hacia abajo. El fragmento alt muestra dos caminos alternativos.')
    s.save('secuencia')


def actividades():
    s=Sheet(1800,1560,'Diagrama de actividades · Registrar cita','Acciones y decisiones de una solicitud de cita.','10')
    def action(x,y,label,width=580):
        s.roundrect((x-width/2,y-52,x+width/2,y+52),30,'#eaf3fb',GREEN,3)
        s.text(x,y,label,31,True)
    s.draw.ellipse(s.box((880,210,920,250)),fill=INK)
    action(900,360,'Ingresar datos de la cita')
    action(900,570,'Revisar paciente y disponibilidad')
    s.flow([(900,250),(900,308)])
    s.flow([(900,412),(900,518)])
    s.draw.polygon([s.box(p) for p in [(900,710),(1080,820),(900,930),(720,820)]],fill='#f1f0fc',outline=GREEN,width=6)
    s.text(900,820,['¿Datos y horario','válidos?'],31,True)
    s.flow([(900,622),(900,710)])
    action(420,1050,'Informar el rechazo',530)
    action(1380,1050,'Guardar cita pendiente',530)
    action(1380,1270,'Mostrar confirmación',530)
    s.flow([(720,820),(420,820),(420,998)],'[no]',(530,780),29)
    s.flow([(1080,820),(1380,820),(1380,998)],'[sí]',(1260,780),29)
    s.flow([(1380,1102),(1380,1218)])
    s.draw.ellipse(s.box((870,1390,930,1450)),outline=GREEN,width=6)
    s.draw.ellipse(s.box((882,1402,918,1438)),fill=GREEN)
    s.flow([(420,1102),(420,1420),(870,1420)])
    s.flow([(1380,1322),(1380,1420),(930,1420)])
    s.footer('Círculo: inicio o fin · Rectángulo redondeado: acción · Rombo: decisión.')
    s.save('actividades')


if __name__=='__main__':
    for render in [casos,clases,secuencia,actividades]:render()
