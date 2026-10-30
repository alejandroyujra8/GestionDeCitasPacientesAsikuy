"""Imágenes de los modelos de Asikuy, con texto y conexiones revisables.

El estilo usa la referencia visual creada con ImageGen. Las etiquetas y las
conexiones se dibujan por separado para conservar el contenido del análisis.
Requiere Pillow. Los archivos finales se sirven como PNG, sin recursos externos.
"""
from pathlib import Path
from functools import lru_cache
from math import atan2, cos, sin, pi
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'assets' / 'diagrams'
SCALE = 2
INK = '#243455'
GREEN = '#3f4fa1'
LINE = '#5e74ad'
SAGE = '#e2eff5'
PALE = '#f5f8fc'
BORDER = '#d4dfee'
GRAY = '#66768e'


@lru_cache(None)
def font(size, bold=False):
    name = 'NimbusSans-Bold.otf' if bold else 'NimbusSans-Regular.otf'
    path = ROOT / 'assets' / 'fonts' / name
    if not path.exists():
        path = Path('/usr/share/fonts/opentype/urw-base35') / name
    if not path.exists():
        path = Path('/usr/share/fonts/truetype/dejavu') / ('DejaVuSans-Bold.ttf' if bold else 'DejaVuSans.ttf')
    return ImageFont.truetype(str(path), round(size * SCALE))


class Sheet:
    def __init__(self, width, height, title, subtitle, number):
        self.w, self.h = width, height
        self.image = Image.new('RGB', (width*SCALE, height*SCALE), '#ffffff')
        self.draw = ImageDraw.Draw(self.image)
        self.roundrect((45, 35, width-45, 157), 20, SAGE, None)
        self.text(80, 81, title, 43, True, anchor='left')
        self.text(80, 127, subtitle, 25, color=GRAY, anchor='left')
        self.roundrect((width-235, 64, width-75, 126), 27, '#f7fbfd', '#b9d6e7', 2)
        self.text(width-155, 95, f'AS / {number}', 25, True)

    def box(self, bounds):
        return tuple(round(v*SCALE) for v in bounds)

    def roundrect(self, bounds, radius=12, fill='white', outline=GREEN, width=3):
        self.draw.rounded_rectangle(self.box(bounds), radius=round(radius*SCALE), fill=fill, outline=outline, width=round(width*SCALE))

    def text(self, x, y, value, size=27, bold=False, color=INK, anchor='center'):
        lines = value if isinstance(value, (list, tuple)) else str(value).split('\n')
        line_height = size*1.27
        for i, line in enumerate(lines):
            yy = y + (i-(len(lines)-1)/2)*line_height
            self.draw.text((round(x*SCALE), round(yy*SCALE)), str(line), font=font(size,bold), fill=color, anchor='lm' if anchor=='left' else 'mm')

    def label(self, x, y, value, size=25, color=INK):
        lines = value if isinstance(value, (list,tuple)) else str(value).split('\n')
        ww = max(font(size).getlength(str(line))/SCALE for line in lines)
        hh = size*1.27*len(lines)
        self.roundrect((x-ww/2-7,y-hh/2-3,x+ww/2+7,y+hh/2+3),5,'#ffffff',None)
        self.text(x,y,lines,size,color=color)

    def entity(self, x, y, width, height, title, size=28):
        self.roundrect((x,y,x+width,y+height),9,'#e9f7f8',GREEN,3)
        self.text(x+width/2,y+height/2,title,size,True)

    def process(self, x, y, radius, number, title, neighbor=False, size=28):
        self.draw.ellipse(self.box((x-radius,y-radius,x+radius,y+radius)),fill='#eef2fb' if neighbor else '#ffffff',outline=GREEN,width=round(3.5*SCALE))
        self.text(x,y-radius*.43,number,26,True,color=GREEN)
        self.text(x,y+15,title,size,True)

    def store(self, x, y, width, title, height=70, size=25):
        self.roundrect((x,y,x+width,y+height),0,'#edf1fb',None)
        self.draw.line([self.box((x,y)),self.box((x+width,y))],fill=GREEN,width=round(3*SCALE))
        self.draw.line([self.box((x,y+height)),self.box((x+width,y+height))],fill=GREEN,width=round(3*SCALE))
        self.text(x+width/2,y+height/2,title,size,True)

    def flow(self, points, label=None, at=None, size=25, color=LINE, width=3):
        scaled=[self.box(point) for point in points]
        self.draw.line(scaled,fill=color,width=round(width*SCALE),joint='curve')
        x,y=points[-1];px,py=points[-2]
        angle=atan2(y-py,x-px)
        length=15;spread=0.5
        tip=[(x,y),(x-length*cos(angle-spread),y-length*sin(angle-spread)),(x-length*cos(angle+spread),y-length*sin(angle+spread))]
        self.draw.polygon([self.box(p) for p in tip],fill=color)
        if label and at:self.label(at[0],at[1],label,size,color=INK)

    def line(self, points, color=LINE, width=3, dashed=False):
        for a,b in zip(points,points[1:]):
            if not dashed:
                self.draw.line([self.box(a),self.box(b)],fill=color,width=round(width*SCALE))
            else:
                dx,dy=b[0]-a[0],b[1]-a[1]
                distance=(dx*dx+dy*dy)**.5
                for start in range(0,round(distance),18):
                    end=min(start+10,distance)
                    self.draw.line([self.box((a[0]+dx*start/distance,a[1]+dy*start/distance)),self.box((a[0]+dx*end/distance,a[1]+dy*end/distance))],fill=color,width=round(width*SCALE))

    def footer(self, text):
        self.line([(55,self.h-87),(self.w-55,self.h-87)],'#b9d6e7',2)
        self.text(65,self.h-51,text,23,color=GRAY,anchor='left')

    def save(self, name):
        OUT.mkdir(parents=True,exist_ok=True)
        temporary=OUT/(name+'.pending')
        self.image.save(temporary,format='PNG',optimize=True)
        with Image.open(temporary) as check:
            check.verify()
        temporary.replace(OUT/(name+'.png'))
        print(f'{name}.png: {self.image.width} × {self.image.height}')


def contexto():
    s=Sheet(1800,1250,'Diagrama de contexto','Sistema de Gestión de Citas y Pacientes · Asikuy','01')
    s.entity(80,545,360,150,'RECEPCIÓN',34)
    s.entity(1360,545,360,150,'ODONTÓLOGO',34)
    s.entity(690,215,420,120,'ADMINISTRACIÓN',33)
    s.process(900,655,175,'0',['Gestionar citas','y pacientes'],size=35)
    s.flow([(440,580),(580,580),(580,610),(731,610)],['Datos de pacientes','Solicitudes de citas','Consulta de agenda'],(575,485),27)
    s.flow([(731,700),(580,700),(580,665),(440,665)],['Datos y resultados','de pacientes y citas','Agenda'],(575,790),27)
    s.flow([(1360,580),(1220,580),(1220,610),(1069,610)],['Consulta de agenda','Estado de la cita'],(1220,500),27)
    s.flow([(1069,700),(1220,700),(1220,665),(1360,665)],['Agenda','Confirmación del cambio'],(1220,785),27)
    s.flow([(840,335),(840,491)],['Datos de odontólogos','Horarios y solicitud','de reportes'],(580,390),27)
    s.flow([(960,491),(960,335)],['Confirmación de cambios','Reportes'],(1230,413),27)
    s.roundrect((210,960,1590,1080),18,PALE,BORDER,2)
    s.text(900,1000,'El paciente solicita su cita a recepción.',31,True)
    s.text(900,1043,'Recepción ingresa sus datos al sistema.',28,color=GRAY)
    s.footer('Rectángulo: usuario · Círculo: sistema · Flecha: información que entra o sale.')
    s.save('contexto')


def general():
    s=Sheet(1800,1620,'DFD general · Nivel 0','Los cuatro procesos principales del sistema.','02')
    for index,(ox,oy,title) in enumerate([(50,200,'PACIENTES'),(915,200,'CITAS'),(50,875,'AGENDA'),(915,875,'REPORTES')],1):
        s.roundrect((ox,oy,ox+835,oy+640),22,PALE,BORDER,2)
        s.text(ox+30,oy+37,title,26,True,color=GREEN,anchor='left')
        def e(x,y,w,h,t,size=26):s.entity(ox+x,oy+y,w,h,t,size)
        def p(num,title):s.process(ox+417,oy+340,84,num,title,size=28)
        def d(x,title,w=210):s.store(ox+x,oy+550,w,title,size=25)
        def f(points,label,at,size=25):s.flow([(ox+x,oy+y) for x,y in points],label,(ox+at[0],oy+at[1]),size)
        if index in (1,4):
            e(282,95,270,80,'RECEPCIÓN' if index==1 else 'ADMINISTRACIÓN')
            p(str(index),['Gestionar','pacientes'] if index==1 else ['Generar','reportes'])
            f([(377,175),(377,266)],['Datos / consulta','de pacientes'] if index==1 else ['Criterios del','reporte'],(230,220))
            f([(457,266),(457,175)],['Datos y','resultado'] if index==1 else 'Reporte',(620,220))
        elif index==2:
            e(60,95,270,80,'RECEPCIÓN');e(505,95,270,80,'ODONTÓLOGO')
            p('2',['Gestionar','citas'])
            f([(285,175),(285,235),(357,235),(357,282)],['Solicitud','de cita'],(200,217))
            f([(337,310),(95,310),(95,175)],'Resultado',(180,285))
            f([(550,175),(550,235),(477,235),(477,282)],['Estado','de cita'],(645,217))
            f([(497,310),(740,310),(740,175)],'Resultado',(657,285))
        else:
            e(35,95,210,80,'RECEPCIÓN',25);e(312,95,210,80,'ODONTÓLOGO',24);e(590,95,210,80,'ADMINISTRACIÓN',22)
            p('3',['Gestionar','agenda'])
            f([(205,175),(205,235),(357,235),(357,282)],'Consulta',(195,211),24)
            f([(337,310),(65,310),(65,175)],'Agenda',(160,283))
            f([(397,175),(397,258)],'Consulta',(350,211),23)
            f([(437,258),(437,175)],'Agenda',(485,211),23)
            f([(630,175),(630,235),(477,235),(477,282)],['Datos /','horarios'],(655,211),24)
            f([(497,310),(770,310),(770,175)],'Resultado',(670,283))
        if index==1:
            d(247,'D1 · Pacientes',340)
            f([(377,414),(377,550)],['Registro /','actualización'],(225,480))
            f([(457,550),(457,414)],['Datos del','paciente'],(630,480))
        else:
            d(55,'D1 · Pacientes');d(312,'D2 · Citas');d(565,['D3 · Odontólogos','y horarios'],220)
            f([(160,550),(160,440),(337,440),(337,370)],['Datos del','paciente'],(155,492))
            if index==2:
                f([(397,422),(397,550)],['Registro /','cambios'],(315,485),23)
                f([(437,550),(437,422)],['Citas','existentes'],(515,485),23)
            else:f([(417,550),(417,424)],'Citas',(485,488))
            f([(622,550),(622,440),(497,440),(497,370)],'Horarios' if index==3 else ('Disponibilidad' if index==2 else 'Odontólogos'),(670,490),24)
            if index==3:
                f([(477,399),(770,399),(770,550)],'Cambios',(768,465),23)
    s.footer('D1, D2 y D3 se repiten para facilitar la lectura; representan los mismos almacenes.')
    s.save('dfd-general')


def citas():
    s=Sheet(1800,1800,'DFD Nivel 1 · Gestionar citas','Detalle del proceso 2: registrar, reprogramar o actualizar una cita.','03')
    s.entity(75,220,350,95,'RECEPCIÓN',31);s.entity(1375,220,350,95,'ODONTÓLOGO',31)
    s.process(900,340,100,'2.1',['Clasificar','solicitud'],size=32)
    s.flow([(425,268),(700,268),(810,300)],'Solicitudes de citas',(610,225),28)
    s.flow([(1375,268),(1100,268),(990,300)],'Estado de cita',(1200,225),28)
    for cx,num,title in [(350,'2.2','Registrar'),(900,'2.3','Reprogramar'),(1450,'2.4','Actualizar estado')]:
        s.roundrect((cx-270,595,cx+270,1210),22,PALE,BORDER,2)
        s.process(cx,760,100,num,[title,'cita'] if num!='2.4' else ['Actualizar','estado'],size=31)
    s.flow([(800,340),(350,340),(350,660)],'Nueva cita',(540,470),30)
    s.flow([(900,440),(900,660)],'Reprogramación',(1090,540),29)
    s.flow([(1000,340),(1450,340),(1450,660)],['Confirmación / cancelación','Atención / inasistencia'],(1400,475),27)
    for cx in (350,900):
        s.store(cx-265,1080,170,['D1','Pacientes'],80,23)
        s.store(cx-85,1080,170,['D2','Citas'],80,23)
        s.store(cx+95,1080,170,['D3 · Odontólogos','y horarios'],80,20)
        s.flow([(cx-180,1080),(cx-180,930),(cx-75,930),(cx-75,826)],'Paciente',(cx-175,985),24)
        s.flow([(cx+20,1080),(cx+20,858)],'Datos de citas',(cx+95,1013),21)
        s.flow([(cx-20,858),(cx-20,1080)],'Registro / cambios',(cx-75,880),21)
        s.flow([(cx+180,1080),(cx+180,930),(cx+75,930),(cx+75,826)],'Horarios',(cx+180,980),24)
    s.store(1295,1020,310,'D2 · Citas',85,29)
    s.flow([(1430,858),(1430,1020)],'Estado actualizado',(1315,947),23)
    s.flow([(1470,1020),(1470,858)],'Estado actual',(1595,947),23)
    s.process(900,1500,100,'2.5',['Comunicar','resultado'],size=32)
    s.flow([(250,760),(45,760),(45,1355),(850,1355),(850,1413)],'Resultado del registro',(320,1320),27)
    s.flow([(970,830),(1200,830),(1200,1365),(940,1365),(940,1408)],'Resultado de reprogramación',(1080,1315),25)
    s.flow([(1550,760),(1755,760),(1755,1380),(970,1380),(970,1429)],'Resultado de estado',(1570,1330),26)
    s.flow([(830,410),(830,505),(620,505),(620,1420),(820,1420),(820,1440)],'Solicitud no válida',(740,1260),26)
    s.entity(90,1570,350,90,'RECEPCIÓN',30);s.entity(1360,1570,350,90,'ODONTÓLOGO',30)
    s.flow([(800,1500),(510,1500),(510,1615),(440,1615)],'Resultado de cita',(605,1550),26)
    s.flow([(1000,1500),(1280,1500),(1280,1615),(1360,1615)],'Resultado del cambio',(1190,1550),25)
    s.footer('Los almacenes repetidos D1–D3 son los mismos datos.')
    s.save('dfd-citas')


def registro():
    s=Sheet(1800,1400,'DFD Nivel 2 · Registrar cita','Detalle del proceso 2.2: comprobar los datos antes de guardar.','04')
    s.process(145,410,85,'2.1',['Clasificar','solicitud'],True,26)
    s.process(550,410,110,'2.2.1',['Verificar','paciente'],size=34)
    s.process(1050,410,110,'2.2.2',['Validar','horario'],size=34)
    s.process(1550,410,110,'2.2.3',['Guardar','cita'],size=34)
    s.flow([(230,410),(440,410)],['Datos de','nueva cita'],(335,335),28)
    s.flow([(660,410),(940,410)],'Paciente válido',(800,350),30)
    s.flow([(1160,410),(1440,410)],'Cita validada',(1300,350),30)
    s.store(400,800,300,'D1 · Pacientes',85,31)
    s.store(900,800,300,'D2 · Citas',85,31)
    s.store(900,965,400,'D3 · Odontólogos y horarios',85,28)
    s.flow([(550,800),(550,520)],['Datos del','paciente'],(685,670),28)
    s.flow([(1050,800),(1050,520)],['Citas','existentes'],(1180,670),28)
    s.flow([(1100,965),(1100,925),(850,925),(850,610),(980,610),(980,494)],'Disponibilidad',(800,840),28)
    s.flow([(1550,520),(1550,840),(1200,840)],'Nueva cita',(1450,690),29)
    s.process(1550,1130,95,'2.5',['Comunicar','resultado'],True,29)
    s.flow([(1660,410),(1730,410),(1730,1130),(1645,1130)],['Cita','registrada'],(1710,980),27)
    s.flow([(1120,494),(1350,494),(1350,1130),(1455,1130)],['Rechazo:','horario ocupado'],(1460,960),27)
    s.flow([(470,488),(300,488),(300,1270),(1550,1270),(1550,1225)],'Rechazo: paciente no válido',(820,1230),28)
    s.footer('2.1 entrega la solicitud; 2.5 comunica la confirmación o el motivo del rechazo.')
    s.save('dfd-registro')


def datos():
    s=Sheet(1800,1380,'Modelo entidad-relación · ER','Qué datos guardamos y cómo se relacionan.','05')
    def card(x,y,width,title,fields):
        h=84+len(fields)*43
        s.roundrect((x,y,x+width,y+h),16,'#f7f9fd',GREEN,3)
        s.roundrect((x+3,y+3,x+width-3,y+70),13,SAGE,None)
        s.text(x+25,y+36,title,32,True,anchor='left')
        for i,field in enumerate(fields):s.text(x+26,y+102+i*43,field,27,anchor='left')
        return h
    card(65,240,430,'PACIENTE',['PK  id_paciente','nombres + apellidos','teléfono + (correo)','(identificador) + activo'])
    card(650,430,500,'CITA',['PK  id_cita','FK  id_paciente','FK  id_odontologo','FK  id_usuario_creador','inicio + fin','motivo + estado','creado_en + actualizado_en'])
    od_h=card(1305,240,430,'ODONTÓLOGO',['PK  id_odontologo','nombres + apellidos','activo'])
    card(65,895,430,'USUARIO',['PK  id_usuario','nombre_usuario','credencial_hash + rol','FK  (id_odontologo)','activo'])
    card(1305,895,430,'HORARIO',['PK  id_horario','FK  id_odontologo','fecha','hora_inicio + hora_fin','disponible'])
    s.line([(495,350),(575,350),(575,520),(650,520)])
    s.label(530,318,'1',30);s.label(614,490,'0..N',26)
    s.line([(1305,350),(1225,350),(1225,520),(1150,520)])
    s.label(1270,318,'1',30);s.label(1190,490,'0..N',26)
    s.line([(495,1030),(575,1030),(575,730),(650,730)])
    s.label(530,1000,'1',30);s.label(612,700,'0..N',26)
    s.line([(1520,240+od_h),(1520,895)])
    s.label(1560,540,'1',30);s.label(1570,850,'0..N',27)
    s.line([(495,1100),(610,1100),(610,310),(1245,310),(1245,415),(1305,415)],'#879abd',2,True)
    s.label(900,278,'Cuenta de odontólogo: vínculo opcional',25)
    s.label(550,1140,'0..1',25);s.label(1260,455,'0..1',25)
    s.footer('PK: identificador · FK: vínculo con otro registro · 0..N: ninguno o varios · 0..1: ninguno o uno.')
    s.save('entidad-relacion')


def estados():
    s=Sheet(1800,1390,'Estados de una cita · DTE','Qué puede pasar con una cita después de registrarla.','06')
    def state(x,y,title,closed=False):
        s.roundrect((x-185,y-55,x+185,y+55),40,SAGE if not closed else '#edf4fc',GREEN,3)
        if closed:s.roundrect((x-178,y-48,x+178,y+48),35,None,'#98bdd0',2)
        s.text(x,y,title,32,True)
    state(900,310,'PENDIENTE');state(900,610,'CONFIRMADA')
    state(300,1010,'ATENDIDA',True);state(900,1010,'CANCELADA',True);state(1500,1010,'NO ASISTIÓ',True)
    s.draw.ellipse(s.box((480,297,506,323)),fill=INK)
    s.flow([(506,310),(715,310)],'Registrar cita',(615,265),29)
    s.flow([(900,365),(900,555)],'Confirmar cita',(1080,465),30)
    s.flow([(790,365),(300,365),(300,955)],'Registrar atención',(300,800),28)
    s.flow([(715,610),(380,610),(380,955)],'Registrar atención',(590,650),28)
    s.flow([(760,255),(760,205),(85,205),(85,1200),(900,1200),(900,1065)],'Cancelar cita',(540,1160),29)
    s.flow([(900,665),(900,955)],'Cancelar cita',(1040,825),29)
    s.flow([(1085,310),(1730,310),(1730,865),(1560,865),(1560,955)],['Registrar','inasistencia'],(1640,790),28)
    s.flow([(1085,610),(1450,610),(1450,955)],['Registrar','inasistencia'],(1430,730),28)
    s.roundrect((430,1250,1550,1305),12,PALE,None)
    s.text(990,1278,'Reprogramar cambia el horario y conserva el estado pendiente o confirmado.',26,color=GRAY)
    s.footer('Recepción: confirmar, cancelar o reprogramar. Odontólogo: registrar atención o inasistencia.')
    s.save('estados')


if __name__=='__main__':
    for make in (contexto,general,citas,registro,datos,estados):make()
