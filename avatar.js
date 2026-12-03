const AVATAR = (() => {
  const features = {
    face: ['脸型', '椭圆', '圆润', '方颌', '长脸'],
    hair: ['发型', '短侧分', '齐肩短发', '自然卷', '寸头', '长波浪', '高发髻'],
    eyes: ['眼型', '杏眼', '细长', '圆眼'],
    nose: ['鼻型', '直鼻', '圆鼻', '小鼻'],
    mouth: ['嘴型', '自然', '浅笑', '饱满'],
    accessory: ['配饰', '无', '圆框眼镜', '方框眼镜', '耳饰', '墨镜'],
    clothes: ['衣领', '翻领', '高领', '圆领', '衬衫'],
  };
  const presets = [
    { name: '短侧分', face: 0, hair: 0, eyes: 0, nose: 0, mouth: 1, accessory: 0, clothes: 0 },
    { name: '齐肩发', face: 1, hair: 1, eyes: 1, nose: 2, mouth: 0, accessory: 3, clothes: 1 },
    { name: '自然卷', face: 2, hair: 2, eyes: 2, nose: 1, mouth: 1, accessory: 1, clothes: 2 },
    { name: '高发髻', face: 3, hair: 5, eyes: 0, nose: 0, mouth: 2, accessory: 0, clothes: 3 },
  ];

  // Match the jaw to the same eye line and brow height across all four face shapes.
  const faces = [
    'M75 97 C74 66 93 49 127 49 C161 49 181 67 181 97 L178 123 C176 145 166 164 148 179 Q128 196 109 181 C90 166 80 147 77 124Z',
    'M72 98 C72 67 94 51 127 51 C160 51 184 69 184 99 L182 123 C181 146 169 167 150 178 Q128 192 106 178 C85 167 74 146 73 123Z',
    'M73 98 C72 67 93 48 127 48 C164 48 185 69 183 99 L181 125 174 152 Q167 169 146 181 Q128 190 110 181 Q89 169 82 151 L75 125Z',
    'M78 98 C78 67 96 46 127 46 C161 46 179 65 178 98 L176 128 C174 154 164 175 149 187 Q128 204 108 187 C91 175 82 153 80 128Z',
  ];
  const hair = [
    {
      front: 'M75 112 C64 99 63 79 68 65 C73 48 87 39 104 36 C113 29 130 27 147 32 C167 31 183 43 188 60 C194 79 188 93 182 110 L174 104 C176 89 171 73 165 66 C149 75 126 67 111 55 C101 70 87 75 79 92Z',
      highlights: 'M75 68 C88 47 108 42 126 47 C141 52 153 57 169 53 M87 49 C104 36 124 35 142 41',
    },
    {
      back: 'M58 106 C55 58 84 32 125 31 C169 29 199 58 199 107 L200 174 C198 192 172 205 157 193 L101 194 C68 203 52 180 55 161Z',
      front: 'M69 146 C57 134 57 103 60 79 C65 43 92 34 117 35 L132 38 C165 30 197 59 195 94 C197 126 192 160 183 178 Q173 192 164 193 C177 164 177 128 175 103 C175 75 147 71 129 52 C117 69 95 77 85 88 C76 101 78 147 91 181 Q76 177 69 146Z',
      highlights: 'M70 82 C79 56 98 50 116 43 M148 48 C177 61 186 80 186 113 L184 143',
    },
    {
      front: 'M75 111 Q65 108 66 96 C54 92 56 75 65 68 C60 57 67 46 79 44 C80 31 94 26 104 31 C112 19 130 22 137 29 C150 19 165 29 169 38 C186 34 192 47 191 55 C205 63 201 80 194 87 C196 101 188 110 180 111 L175 97 Q177 83 169 75 Q159 80 151 70 Q139 76 129 66 Q118 76 107 68 Q96 79 87 75 Q78 86 77 106Z',
      highlights: 'M72 63 Q74 52 87 53 M94 40 Q103 33 112 42 M120 36 Q129 29 138 38 M148 38 Q159 35 165 47 M177 47 Q186 48 186 58 M71 84 Q65 75 75 70',
    },
    {
      front: 'M75 106 C72 94 70 74 77 61 C85 43 106 37 126 36 C154 36 173 45 181 63 C186 75 184 93 179 105 L174 97 C168 71 163 59 150 53 C127 52 105 56 91 68 Q81 83 79 100Z',
      highlights: 'M88 60 Q117 41 153 49',
      color: '#555555',
    },
    {
      back: 'M59 85 C68 44 96 28 126 29 C163 26 193 52 197 82 C195 124 203 140 215 161 C229 184 222 204 208 224 L183 237 72 234 C44 221 38 196 49 171 C63 144 53 121 59 85Z',
      front: 'M71 189 C78 156 67 141 64 117 C58 84 69 52 98 39 C121 29 151 34 169 50 C190 67 197 89 193 111 C190 137 198 155 209 175 C215 192 207 214 189 222 C198 190 173 161 176 125 C180 94 173 71 145 60 Q135 57 124 48 C115 64 97 70 87 84 C77 102 83 132 89 153 C96 179 87 206 71 219 Q76 204 71 189Z',
      highlights: 'M74 90 C79 66 102 54 117 45 M157 52 C185 70 189 91 186 115 C183 145 197 163 201 181',
    },
    {
      back: 'M134 61 C126 51 126 35 133 24 C141 10 158 11 167 21 C176 27 179 42 169 55 L156 65Z',
      front: 'M75 111 C68 96 67 78 75 61 C84 43 103 36 125 35 C147 35 172 47 181 63 C189 78 188 97 181 110 L174 102 C174 84 167 72 155 68 C143 65 130 64 121 55 C109 66 96 75 85 79 Q78 89 78 107Z',
      highlights: 'M76 74 Q88 51 121 44 M135 47 Q155 59 171 62 M144 23 Q152 17 162 25',
    },
  ];

  function path(ctx, data, fill, stroke, width = 2) {
    const shape = new Path2D(data);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill(shape);
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = width;
      ctx.stroke(shape);
    }
  }

  function ellipse(ctx, x, y, rx, ry, fill, stroke, width = 2) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = width;
      ctx.stroke();
    }
  }

  function tone(ctx, coordinates, stops) {
    const gradient = ctx.createLinearGradient(...coordinates);
    for (const [offset, color] of stops) gradient.addColorStop(offset, color);
    return gradient;
  }

  function drawClothes(ctx, style) {
    const shoulder = 'M15 256 C27 221 53 211 89 202 Q103 198 106 189 L150 189 Q155 198 170 202 C204 211 233 225 244 256Z';
    path(ctx, shoulder, ['#292929', '#303030', '#484848', '#4c4c4c'][style]);
    path(ctx, 'M152 198 C197 208 227 221 242 256 L164 256 Q160 231 152 198Z', '#252525');
    path(ctx, 'M107 164 L149 164 L151 190 Q155 200 162 202 Q142 224 126 229 Q111 221 94 202 C107 196 107 184 107 164Z', '#c9c9c9');
    path(ctx, 'M107 168 L150 168 L151 193 C139 205 121 203 107 196Z', '#a1a1a1');
    if (style === 0) {
      path(ctx, 'M100 199 Q128 219 154 199 L162 208 L150 256 H109 L93 209Z', '#dddddd');
      path(ctx, 'M93 202 L109 208 118 256 H108 L81 227 90 219 80 215Z M155 202 L143 211 137 256 H150 L176 227 164 220 173 216Z', '#575757');
      path(ctx, 'M106 210 Q128 221 150 210', null, '#858585', 2.2);
    } else if (style === 1) {
      path(ctx, 'M104 195 Q126 204 152 194 L162 219 C151 234 106 235 94 219Z', '#292929');
      path(ctx, 'M100 211 Q124 224 157 211 M97 218 Q126 233 160 218', null, '#626262', 1.8);
    } else if (style === 2) {
      path(ctx, 'M92 204 Q127 240 162 204 L170 209 Q128 251 85 209Z', '#222222');
      path(ctx, 'M52 241 Q76 233 91 231 M165 231 Q188 236 206 246', null, '#666666', 2);
    } else {
      path(ctx, 'M93 203 L106 194 127 215 115 229Z M162 203 L149 194 127 215 139 229Z', '#e4e4e4');
      path(ctx, 'M127 215 L127 256', null, '#8c8c8c', 2);
      ellipse(ctx, 128, 236, 1.8, 1.8, '#bbbbbb');
      ellipse(ctx, 128, 249, 1.8, 1.8, '#bbbbbb');
    }
  }

  function drawSkin(ctx, state) {
    path(ctx, 'M77 111 C67 102 61 112 64 123 C65 137 74 146 82 140 L80 119Z', '#bebebe');
    path(ctx, 'M178 108 C188 102 195 110 192 124 C190 138 183 144 175 141Z', '#a2a2a2');
    path(ctx, 'M70 118 Q74 114 77 124 M187 116 Q183 114 180 124', null, '#8f8f8f', 1.9);

    const face = faces[state.face];
    const light = tone(ctx, [78, 89, 184, 153], [
      [0, '#eeeeee'], [.51, '#f6f6f6'], [.76, '#d8d8d8'], [1, '#a7a7a7'],
    ]);
    path(ctx, face, light);
    ctx.save();
    ctx.clip(new Path2D(face));
    const shade = tone(ctx, [122, 116, 175, 154], [[0, '#d8d8d850'], [1, '#989898']]);
    path(ctx, 'M163 61 Q182 75 185 115 C185 154 168 174 149 189 L122 197 C138 182 152 170 155 158 Q164 146 164 131 Q156 121 157 113 Q168 97 163 61Z', shade);
    path(ctx, 'M79 130 Q90 137 101 134 Q99 151 94 155 Q82 146 79 130Z', '#d5d5d5');
    path(ctx, 'M112 169 Q129 174 146 168 Q141 178 129 178 Q118 177 112 169Z', '#eeeeee');
    ctx.restore();
  }

  function drawEye(ctx, x, mirror, style) {
    const profiles = [
      ['M-11 1 Q-1 -7 11 0 Q1 5 -11 1Z', 'M-11 1 Q-1 -7 11 0', 4.0],
      ['M-11 1 Q-1 -5 11 -1 Q1 4 -11 1Z', 'M-11 1 Q-1 -5 11 -1', 3.6],
      ['M-11 1 Q-1 -9 11 0 Q1 7 -11 1Z', 'M-11 1 Q-1 -9 11 0', 4.4],
    ];
    const [opening, lid, iris] = profiles[style];
    ctx.save();
    ctx.translate(x, 113);
    ctx.scale(mirror, 1);
    path(ctx, 'M-13 -11 C-8 -15 1 -15 10 -12 L11 -10 C2 -12 -7 -12 -13 -8Z', '#444444');
    path(ctx, opening, '#f8f8f8');
    ctx.save();
    ctx.clip(new Path2D(opening));
    ellipse(ctx, .2, -.5, iris, iris, '#424242');
    ellipse(ctx, .2, -.5, 2.1, 2.65, '#222222');
    ellipse(ctx, -1.1, -1.9, 1.05, 1.05, '#ffffff');
    ctx.restore();
    path(ctx, lid, null, '#3a3a3a', 2.3);
    ctx.restore();
  }

  function drawFeatures(ctx, state) {
    drawEye(ctx, 104, 1, state.eyes);
    drawEye(ctx, 152, -1, state.eyes);
    const bridge = [
      'M132 114 Q131 129 135 136 L129 144 121 140 Q125 128 132 114Z',
      'M132 116 Q131 128 137 136 Q137 143 129 145 Q121 144 120 139 Q125 132 132 116Z',
      'M131 121 Q131 130 134 136 L129 142 122 139 Q126 132 131 121Z',
    ][state.nose];
    path(ctx, bridge, '#c2c2c2');
    path(ctx, state.nose === 1 ? 'M119 140 Q122 138 125 141 M131 141 Q134 138 138 140' : 'M121 139 Q123 137 126 140 M131 140 Q134 137 136 139', null, '#777777', 1.85);
    const lips = [
      ['M113 155 Q121 152 126 153 Q129 154 132 152 Q139 152 145 155 Q130 165 113 155Z', 'M113 155 Q127 158 145 155'],
      ['M111 153 Q126 157 131 155 Q139 156 146 151 Q140 161 130 163 Q119 163 111 153Z', 'M111 153 Q127 161 146 151'],
      ['M112 155 Q122 150 127 152 Q130 152 134 151 Q140 152 146 155 Q130 168 112 155Z', 'M112 155 Q127 159 146 155'],
    ][state.mouth];
    path(ctx, lips[0], '#9e9e9e');
    path(ctx, lips[1], null, '#555555', 1.9);
  }

  function drawAccessory(ctx, accessory) {
    if (accessory === 1) {
      ellipse(ctx, 104, 114, 16, 12.6, null, '#252525', 2.8);
      ellipse(ctx, 152, 114, 16, 12.6, null, '#252525', 2.8);
      path(ctx, 'M120 112 Q128 106 136 112 M78 110 L88 112 M168 112 L178 110', null, '#252525', 2.4);
    }
    if (accessory === 2 || accessory === 4) {
      const frames = 'M88 104 H119 L118 117 Q117 124 111 125 H97 Q90 125 89 118Z M137 104 H168 L167 118 Q166 125 159 125 H145 Q139 125 138 117Z';
      path(ctx, frames, accessory === 4 ? '#2a2a2a' : null, '#292929', 2.8);
      path(ctx, 'M119 110 Q128 106 137 110 M79 109 L88 110 M168 110 L177 109', null, '#292929', 2.6);
      if (accessory === 4) path(ctx, 'M93 110 L100 108 M142 110 L150 108', null, '#969696', 1.9);
    }
    if (accessory === 3) {
      path(ctx, 'M72 137 C63 144 69 154 74 149 M184 136 C194 141 190 152 184 150', null, '#414141', 2.6);
      ellipse(ctx, 72, 137, 2, 2, '#e3e3e3');
      ellipse(ctx, 184, 136, 2, 2, '#e3e3e3');
    }
  }

  function draw(ctx, state) {
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, 256, 256);
    ctx.save();
    ctx.lineCap = ctx.lineJoin = 'round';
    const style = hair[state.hair];
    if (style.back) path(ctx, style.back, '#252525');
    drawClothes(ctx, state.clothes);
    drawSkin(ctx, state);
    drawFeatures(ctx, state);
    path(ctx, style.front, style.color || '#272727');
    path(ctx, style.highlights, null, '#777777', 2.3);
    drawAccessory(ctx, state.accessory);
    ctx.restore();
  }

  return { draw, features, presets };
})();
