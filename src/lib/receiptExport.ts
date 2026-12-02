import { toPng } from 'html-to-image';

export async function downloadElementAsPng(
  element: HTMLElement,
  filename: string,
): Promise<void> {
  const dataUrl = await toPng(element, {
    cacheBust: true,
    pixelRatio: 2,
    backgroundColor: '#FFFDF9',
    width: element.offsetWidth,
    height: element.offsetHeight,
    style: {
      margin: '0',
    },
  });

  const link = document.createElement('a');
  link.download = filename.endsWith('.png') ? filename : `${filename}.png`;
  link.href = dataUrl;
  link.click();
}
