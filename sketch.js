let boats = [];
let seaweeds = [];
let bubbles = [];
let largeBubbleTexts = ['第零單元', '第一單元', '第二單元', '第三單元', '第四單元'];
let largeBubbleLinks = [
  "https://yuannn2007.github.io/20260224/",
  "https://yuannn2007.github.io/20260310/",
  "https://yuannn2007.github.io/20260317/",
  "https://yuannn2007.github.io/20260324/",
  "" // 第四單元暫無連結
];
let myIframe, closeBtn;

function setup() {
  // 創建一個全螢幕的畫布
  createCanvas(windowWidth, windowHeight);

  // 初始化更多船隻 (x, 縮放, 速度)
  boats.push(new Boat(width * 0.1, 0.8, 2));
  boats.push(new Boat(width * 0.4, 1.0, 1.5));
  boats.push(new Boat(width * 0.7, 1.2, 1));
  boats.push(new Boat(width * 0.25, 0.9, 1.2));
  boats.push(new Boat(width * 0.85, 1.1, 1.8));

  // 初始化海草
  for (let i = 0; i < 150; i++) {
    seaweeds.push(new Seaweed(random(width)));
  }

  // 初始化 5 個大的固定泡泡，均勻分佈在海洋中間 (不會消失)
  let oceanCenterY = (height / 4) + (height * 3 / 4) / 2;
  for (let i = 0; i < 5; i++) {
    let x = width * (i + 1) / 6;
    let b = new Bubble(x, oceanCenterY, 300, 0, -1, largeBubbleTexts[i]);
    b.link = largeBubbleLinks[i]; // 賦予連結屬性
    bubbles.push(b);
  }
}

function mousePressed() {
  for (let b of bubbles) {
    // 檢查滑鼠點擊位置是否在圓形泡泡內 (針對有文字的大泡泡)
    if (b.txt && dist(mouseX, mouseY, b.x, b.y) < b.size / 2) {
      if (b.link && b.link !== "") {
        openIframe(b.link);
      }
    }
  }
}

function openIframe(url) {
  if (myIframe) {
    myIframe.attribute('src', url);
    myIframe.show();
    closeBtn.show();
  } else {
    // 建立 3/4 視窗大小的 iframe
    myIframe = createElement('iframe');
    myIframe.attribute('src', url);
    myIframe.style('width', '75%');
    myIframe.style('height', '75%');
    myIframe.style('position', 'fixed');
    myIframe.style('top', '12.5%');
    myIframe.style('left', '12.5%');
    myIframe.style('border', '4px solid #fff');
    myIframe.style('border-radius', '10px');
    myIframe.style('z-index', '99');
    
    closeBtn = createButton('關閉 X');
    closeBtn.style('z-index', '100');
    closeBtn.mousePressed(() => {
      myIframe.hide();
      closeBtn.hide();
    });
  }
  closeBtn.position(windowWidth * 0.83, windowHeight * 0.13);
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  if (closeBtn) closeBtn.position(windowWidth * 0.83, windowHeight * 0.13);
}

function draw() {
  let horizonY = height / 4;

  // 繪製天空 (畫布的上1/4)
  noStroke();
  fill(173, 216, 230);
  rect(0, 0, width, horizonY);

  // 繪製海洋 (畫布的下3/4)
  
  fill(135, 206, 235); 
  rect(0, horizonY, width, height - horizonY);

  // 繪製與更新海草
  for (let s of seaweeds) {
    s.update();
    s.display();
    
    // 隨機從海草頂部生成氣泡
    if (random(1) < 0.005) {
      bubbles.push(new Bubble(s.x + sin(s.noiseOffset) * 20, height - s.h, null, null, horizonY + random(200, 800)));
    }
  }

  // 更新與繪製氣泡
  for (let i = bubbles.length - 1; i >= 0; i--) {
    bubbles[i].update(horizonY);
    bubbles[i].display();
    // 如果氣泡完全破裂消失，從陣列移除
    if (bubbles[i].isDead) bubbles.splice(i, 1);
  }

  // 繪製與更新船隻
  for (let b of boats) {
    b.move();
    b.display(horizonY);
  }
}

class Boat {
  constructor(x, scale, speed) {
    this.x = x;
    this.scale = scale;
    this.speed = speed;
  }

  move() {
    this.x += this.speed;
    // 邊界檢查：讓船在畫布邊緣來回移動
    if (this.x > width + 50) this.x = -100;
    if (this.x < -150) this.x = width + 50;
  }

  display(y_horizon) {
    let hullWidth = 80 * this.scale;
    let hullHeight = 25 * this.scale;
    let mastHeight = 50 * this.scale;
    let sailWidth = 40 * this.scale;

    // 船體位置下移一半
    let bodyY = y_horizon - hullHeight * 0.5;

    // 繪製船體 (上下顛倒的梯形：上寬下窄)
    fill(139, 69, 19);
    noStroke();
    quad(
      this.x, bodyY,                           // 左上
      this.x + hullWidth, bodyY,                // 右上
      this.x + hullWidth * 0.9, bodyY + hullHeight, // 右下
      this.x + hullWidth * 0.1, bodyY + hullHeight  // 左下
    );

    // 繪製桅杆
    fill(100);
    rect(this.x + hullWidth * 0.5 - 2.5 * this.scale, bodyY - mastHeight, 5 * this.scale, mastHeight);

    // 繪製船帆 (根據速度方向決定朝向)
    // 需求：向右移動(speed > 0)旗幟向右
    let sailDir = this.speed > 0 ? 1 : -1; 
    fill(255);
    triangle(
      this.x + hullWidth * 0.5, bodyY - mastHeight,           // 桅杆頂部
      this.x + hullWidth * 0.5, bodyY,                         // 桅杆底部
      this.x + hullWidth * 0.5 + (sailWidth * sailDir), bodyY - mastHeight * 0.5 // 帆尖
    );
  }
}

class Seaweed {
  constructor(x) {
    this.x = x;
    this.h = random(100, 200); // 海草高度
    this.noiseOffset = random(1000); // 隨機偏移讓動態不同步
  }

  update() {
    this.noiseOffset += 0.02;
  }

  display() {
    stroke(34, 139, 34, 200); // 海草綠
    strokeWeight(10);
    noFill();
    let sway = map(sin(this.noiseOffset), -1, 1, -20, 20); // 計算搖擺位移
    
    beginShape();
    vertex(this.x, height); // 底部固定在畫面最下方
    bezierVertex(this.x, height - this.h/2, this.x + sway, height - this.h/2, this.x + sway, height - this.h);
    endShape();
  }
}

class Bubble {
  constructor(x, y, size, speed, popThreshold, txt) {
    this.x = x;
    this.y = y;
    this.size = (size === null || size === undefined) ? random(5, 12) : size;
    this.speed = (speed === null || speed === undefined) ? random(0.5, 1.5) : speed;
    this.popThreshold = (popThreshold === null || popThreshold === undefined) ? (height / 4 + 100) : popThreshold;
    this.txt = txt; // 泡泡內的文字
    this.popped = false;
    this.popTimer = 0;
    this.isDead = false;
    this.shards = []; // 儲存破裂後的粒子位置
  }

  update(horizonY) {
    if (!this.popped) {
      if (this.speed > 0) {
        this.y -= this.speed;
        this.x += sin(frameCount * 0.1) * 0.5; // 左右微晃
      }

      // 在設定的破裂閾值處隨機破掉
      if (this.y < this.popThreshold) {
        // 增加一點隨機感或觸碰到水平面強制破掉
        if (random(1) < 0.05 || this.y <= horizonY) {
          this.popped = true;
          // 初始化破碎效果的粒子 (向四周擴散)
          for (let i = 0; i < 5; i++) {
            let angle = TWO_PI / 5 * i;
            // 粒子擴散速度隨泡泡大小縮放
            let shardSpeed = 2 + (this.size * 0.02);
            this.shards.push({ vx: cos(angle) * shardSpeed, vy: sin(angle) * shardSpeed });
          }
        }
      }
    } else {
      this.popTimer++;
      if (this.popTimer > 10) this.isDead = true;
    }
  }

  display() {
    stroke(255, 255, 255, 150);
    strokeWeight(1);
    if (!this.popped) {
      noFill();
      ellipse(this.x, this.y, this.size);
      
      // 如果有文字，則繪製在泡泡中間
      if (this.txt) {
        push();
        fill(255, 200);
        noStroke();
        textSize(this.size * 0.15);
        textAlign(CENTER, CENTER);
        text(this.txt, this.x, this.y);
        pop();
      }
    } else {
      // 繪製破碎效果 (簡單的線條噴發)
      for (let s of this.shards) {
        let px = this.x + s.vx * this.popTimer;
        let py = this.y + s.vy * this.popTimer;
        line(px, py, px + s.vx, py + s.vy);
      }
    }
  }
}
