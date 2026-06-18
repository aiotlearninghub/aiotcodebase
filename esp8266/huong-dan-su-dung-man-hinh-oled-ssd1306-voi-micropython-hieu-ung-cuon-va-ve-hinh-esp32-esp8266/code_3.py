# Port of Adafruit GFX Arduino library to MicroPython.
class GFX:
    def __init__(self, width, height, pixel, hline=None, vline=None):
        self.width = width
        self.height = height
        self._pixel = pixel
        if hline is None: self.hline = self._slow_hline
        else: self.hline = hline
        if vline is None: self.vline = self._slow_vline
        else: self.vline = vline

    def _slow_hline(self, x0, y0, width, *args, **kwargs):
        if y0 < 0 or y0 > self.height or x0 < -width or x0 > self.width: return
        for i in range(width): self._pixel(x0+i, y0, *args, **kwargs)

    def _slow_vline(self, x0, y0, height, *args, **kwargs):
        if y0 < -height or y0 > self.height or x0 < 0 or x0 > self.width: return
        for i in range(height): self._pixel(x0, y0+i, *args, **kwargs)

    def rect(self, x0, y0, width, height, *args, **kwargs):
        if y0 < -height or y0 > self.height or x0 < -width or x0 > self.width: return
        self.hline(x0, y0, width, *args, **kwargs)
        self.hline(x0, y0+height-1, width, *args, **kwargs)
        self.vline(x0, y0, height, *args, **kwargs)
        self.vline(x0+width-1, y0, height, *args, **kwargs)

    def fill_rect(self, x0, y0, width, height, *args, **kwargs):
        if y0 < -height or y0 > self.height or x0 < -width or x0 > self.width: return
        for i in range(x0, x0+width): self.vline(i, y0, height, *args, **kwargs)

    def line(self, x0, y0, x1, y1, *args, **kwargs):
        steep = abs(y1 - y0) > abs(x1 - x0)
        if steep: x0, y0, x1, y1 = y0, x0, y1, x1
        if x0 > x1: x0, x1, y0, y1 = x1, x0, y1, y0
        dx, dy = x1 - x0, abs(y1 - y0)
        err = dx // 2
        ystep = 1 if y0 < y1 else -1
        while x0 <= x1:
            if steep: self._pixel(y0, x0, *args, **kwargs)
            else: self._pixel(x0, y0, *args, **kwargs)
            err -= dy
            if err < 0:
                y0 += ystep
                err += dx
            x0 += 1

    def circle(self, x0, y0, radius, *args, **kwargs):
        f = 1 - radius
        ddF_x, ddF_y = 1, -2 * radius
        x, y = 0, radius
        self._pixel(x0, y0 + radius, *args, **kwargs)
        self._pixel(x0, y0 - radius, *args, **kwargs)
        self._pixel(x0 + radius, y0, *args, **kwargs)
        self._pixel(x0 - radius, y0, *args, **kwargs)
        while x < y:
            if f >= 0:
                y -= 1
                ddF_y += 2
                f += ddF_y
            x += 1
            ddF_x += 2
            f += ddF_x
            self._pixel(x0 + x, y0 + y, *args, **kwargs)
            self._pixel(x0 - x, y0 + y, *args, **kwargs)
            self._pixel(x0 + x, y0 - y, *args, **kwargs)
            self._pixel(x0 - x, y0 - y, *args, **kwargs)
            self._pixel(x0 + y, y0 + x, *args, **kwargs)
            self._pixel(x0 - y, y0 + x, *args, **kwargs)
            self._pixel(x0 + y, y0 - x, *args, **kwargs)
            self._pixel(x0 - y, y0 - x, *args, **kwargs)

    def fill_circle(self, x0, y0, radius, *args, **kwargs):
        self.vline(x0, y0 - radius, 2*radius + 1, *args, **kwargs)
        f = 1 - radius
        ddF_x, ddF_y = 1, -2 * radius
        x, y = 0, radius
        while x < y:
            if f >= 0:
                y -= 1
                ddF_y += 2
                f += ddF_y
            x += 1
            ddF_x += 2
            f += ddF_x
            self.vline(x0 + x, y0 - y, 2*y + 1, *args, **kwargs)
            self.vline(x0 + y, y0 - x, 2*x + 1, *args, **kwargs)
            self.vline(x0 - x, y0 - y, 2*y + 1, *args, **kwargs)
            self.vline(x0 - y, y0 - x, 2*x + 1, *args, **kwargs)

    def triangle(self, x0, y0, x1, y1, x2, y2, *args, **kwargs):
        self.line(x0, y0, x1, y1, *args, **kwargs)
        self.line(x1, y1, x2, y2, *args, **kwargs)
        self.line(x2, y2, x0, y0, *args, **kwargs)

    def fill_triangle(self, x0, y0, x1, y1, x2, y2, *args, **kwargs):
        if y0 > y1: x0, y0, x1, y1 = x1, y1, x0, y0
        if y1 > y2: x2, y2, x1, y1 = x1, y1, x2, y2
        if y0 > y1: x0, y0, x1, y1 = x1, y1, x0, y0
        if y0 == y2:
            a = min(x0, x1, x2)
            b = max(x0, x1, x2)
            self.hline(a, y0, b-a+1, *args, **kwargs)
            return
        dx01, dy01 = x1 - x0, y1 - y0
        dx02, dy02 = x2 - x0, y2 - y0
        dx12, dy12 = x2 - x1, y2 - y1
        if dy01 == 0: dy01 = 1
        if dy02 == 0: dy02 = 1
        if dy12 == 0: dy12 = 1
        sa, sb = 0, 0
        last = y1 if y1 == y2 else y1-1
        for y in range(y0, last+1):
            a = x0 + sa // dy01
            b = x0 + sb // dy02
            sa += dx01
            sb += dx02
            if a > b: a, b = b, a
            self.hline(a, y, b-a+1, *args, **kwargs)
        sa, sb = dx12 * (y - y1), dx02 * (y - y0)
        while y <= y2:
            a = x1 + sa // dy12
            b = x0 + sb // dy02
            sa += dx12
            sb += dx02
            if a > b: a, b = b, a
            self.hline(a, y, b-a+1, *args, **kwargs)
            y += 1