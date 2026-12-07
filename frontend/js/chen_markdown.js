// 姓名：陈依然 | 学号：24001010703 | 时间：2026-11-16 | 大模型：DeepSeek-V4-Flash
// 功能：轻量 Markdown 渲染（粗体、行内代码、代码块、标题、列表、换行），全部原生实现，不引入第三方库

(function (chen_global) {
  // 先把所有 HTML 特殊字符转义，保证模型输出的内容不能注入标签
  function chen_escapeHtml(chenText) {
    return String(chenText == null ? '' : chenText)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  // 把模型返回的 Markdown 文本转成安全的 HTML 字符串
  function chen_renderMarkdown(chenText) {
    var chenHtml = chen_escapeHtml(chenText);
    var chenCodeBlocks = [];

    // 1. 代码块 ``` 先取出占位，避免后续替换破坏代码内容
    chenHtml = chenHtml.replace(/```[a-zA-Z0-9]*\n?([\s\S]*?)```/g, function (chenMatch, chenCode) {
      var chenIndex = chenCodeBlocks.length;
      chenCodeBlocks.push('<pre class="chen_md-code"><code>' + chenCode.replace(/\n$/, '') + '</code></pre>');
      return '\u0000CODEBLOCK' + chenIndex + '\u0000';
    });

    // 2. 行内代码 `code`
    chenHtml = chenHtml.replace(/`([^`\n]+)`/g, '<code class="chen_md-inline">$1</code>');

    // 3. 粗体 **text**
    chenHtml = chenHtml.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');

    // 4. 三级与二级标题
    chenHtml = chenHtml.replace(/^### (.+)$/gm, '<p class="chen_md-h3">$1</p>');
    chenHtml = chenHtml.replace(/^## (.+)$/gm, '<p class="chen_md-h2">$1</p>');

    // 5. 无序列表与有序列表
    chenHtml = chenHtml.replace(/^\s*[-*] (.+)$/gm, '<span class="chen_md-li">• $1</span>');
    chenHtml = chenHtml.replace(/^\s*(\d+)\. (.+)$/gm, '<span class="chen_md-li">$1. $2</span>');

    // 5.1 列表项是块级元素，去掉它后面的换行，避免每个列表项之间多出空行
    chenHtml = chenHtml.replace(/<\/span>\n+/g, '</span>');

    // 5.2 单独成行的 --- 渲染为分隔线
    chenHtml = chenHtml.replace(/^\s*---+$/gm, '<hr class="chen_md-hr">');

    // 5.3 连续 3 个以上换行压成 2 个，避免模型多输出空行导致大片留白
    chenHtml = chenHtml.replace(/\n{3,}/g, '\n\n');

    // 6. 剩余换行转成 <br>
    chenHtml = chenHtml.replace(/\n/g, '<br>');

    // 7. 还原代码块占位符
    chenHtml = chenHtml.replace(/\u0000CODEBLOCK(\d+)\u0000/g, function (chenMatch, chenIndex) {
      return chenCodeBlocks[Number(chenIndex)];
    });

    return chenHtml;
  }

  chen_global.chen_renderMarkdown = chen_renderMarkdown;
})(window);
