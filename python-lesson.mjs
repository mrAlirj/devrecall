import { parser } from '@lezer/python'

export const sampleCode = `def deep_get(data: dict, path):
    try:
        return reduce(getitem, path, data)
    except Exception as err:
        LOGGER.error(f"Lookup failed: {err}")
        return None`

export function pythonLesson(source, language) {
  const t = (en, fa) => (language === 'fa' ? fa : en)
  const text = (node) => source.slice(node.from, node.to)
  const tree = parser.parse(source)
  const explanations = new Map(),
    calls = new Set()
  const add = (node, message) => {
    const line = source.slice(0, node.from).split('\n').length
    if (!explanations.has(line)) explanations.set(line, message)
  }
  const lookup = new Map([
    [
      'reduce',
      t(
        'functools.reduce combines items from left to right. Its third argument is the initial value.',
        'تابع functools.reduce عناصر را از چپ به راست ترکیب می‌کند. آرگومان سوم مقدار اولیه است.',
      ),
    ],
    [
      'getitem',
      t(
        'operator.getitem(obj, key) reads obj[key]. A key can also be a list index.',
        'تابع operator.getitem(obj, key) مقدار obj[key] را می‌خواند. کلید می‌تواند اندیس فهرست هم باشد.',
      ),
    ],
    [
      'len',
      t(
        'Counts the items in a collection.',
        'تعداد عناصر مجموعه را برمی‌گرداند.',
      ),
    ],
    [
      'print',
      t(
        'Writes values to a text stream, normally standard output.',
        'مقادیر را معمولاً در خروجی استاندارد می‌نویسد.',
      ),
    ],
    [
      'sum',
      t(
        'Adds the values of an iterable to a starting value, zero by default.',
        'مقادیر یک پیمایش‌پذیر را با مقدار اولیه جمع می‌کند. مقدار اولیه به‌طور پیش‌فرض صفر است.',
      ),
    ],
    [
      'range',
      t(
        'Produces an integer sequence that excludes the stop value.',
        'دنباله‌ای از اعداد صحیح می‌سازد که مقدار انتهایی در آن نیست.',
      ),
    ],
    [
      'sorted',
      t(
        'Returns a new sorted list, leaving the input unchanged.',
        'فهرست مرتب‌شدهٔ جدیدی می‌سازد و ورودی را تغییر نمی‌دهد.',
      ),
    ],
    [
      'map',
      t(
        'Returns an iterator that applies a function to each item.',
        'یک پیمایشگر می‌سازد که تابع را روی هر عنصر اعمال می‌کند.',
      ),
    ],
    [
      'enumerate',
      t(
        'Pairs each item with a counter starting at zero by default.',
        'هر عنصر را با یک شمارنده جفت می‌کند که به‌طور پیش‌فرض از صفر شروع می‌شود.',
      ),
    ],
    [
      'LOGGER.error',
      t(
        'For a standard logger, records an error message. LOGGER must be defined.',
        'در یک ثبت‌کنندهٔ استاندارد، پیام خطا را ثبت می‌کند. نام LOGGER باید تعریف شده باشد.',
      ),
    ],
  ])
  let broad = false,
    nested = false,
    fn = '',
    signature = '',
    expression = ''
  const rules = {
    TryStatement: t(
      'Runs the protected block. A matching exception transfers control to its handler.',
      'بلوک را اجرا می‌کند. در صورت بروز خطای منطبق، کنترل به بخش مدیریت خطا می‌رود.',
    ),
    ReturnStatement: t(
      'Returns the expression’s value to the caller. A bare return gives None.',
      'نتیجهٔ عبارت را به فراخواننده برمی‌گرداند. دستور return بدون مقدار، None برمی‌گرداند.',
    ),
    AssignStatement: t(
      'Evaluates the right side and assigns the result to the target on the left.',
      'سمت راست را محاسبه و نتیجه را به سمت چپ اختصاص می‌دهد.',
    ),
    IfStatement: t(
      'Runs this branch if the condition is truthy.',
      'اگر شرط برقرار باشد این شاخه را اجرا می‌کند.',
    ),
    ForStatement: t(
      'Takes one item at a time from the iterable and runs the loop body.',
      'هر بار یک عنصر را برمی‌دارد و بدنهٔ حلقه را اجرا می‌کند.',
    ),
    WhileStatement: t(
      'Repeats the block while the condition holds.',
      'تا وقتی شرط برقرار است بلوک را تکرار می‌کند.',
    ),
    ImportStatement: t(
      'Loads the module and binds the imported names.',
      'ماژول را بارگذاری و نام‌های واردشده را تعریف می‌کند.',
    ),
    else: t('Starts the alternative block.', 'بلوک جایگزین را آغاز می‌کند.'),
    raise: t('Raises an exception.', 'یک استثنا ایجاد می‌کند.'),
    break: t('Exits the innermost loop.', 'از داخلی‌ترین حلقه خارج می‌شود.'),
    continue: t('Skips to the next iteration.', 'به تکرار بعدی حلقه می‌رود.'),
  }
  tree.iterate({
    enter(ref) {
      const node = ref.node
      if (node.type.isError) throw Error('syntax')
      if (node.name === 'FunctionDefinition') {
        const name = text(node.getChild('VariableName'))
        const params = text(node.getChild('ParamList'))
        if (!fn) {
          fn = name
          signature = name + params
        }
        add(
          node,
          t(
            'Defines ' +
              name +
              params +
              '. Annotations describe expected types without enforcing them.',
            'تابع ' +
              name +
              params +
              ' را تعریف می‌کند. نوع‌های مشخص‌شده خودبه‌خود بررسی نمی‌شوند.',
          ),
        )
      } else if (node.name === 'except') {
        const any =
          node.nextSibling?.name === 'Body' ||
          text(node.nextSibling) === 'Exception'
        broad ||= any
        add(
          node,
          any
            ? t(
                'Catches a broad range of errors, including programming mistakes.',
                'طیف گسترده‌ای از خطاها، از جمله اشتباه‌های برنامه‌نویسی را می‌گیرد.',
              )
            : t(
                'Handles exceptions matching the specified type.',
                'استثناهای منطبق با نوع مشخص‌شده را مدیریت می‌کند.',
              ),
        )
      } else if (node.name === 'CallExpression') {
        const name = text(node.firstChild)
        calls.add(name)
        if (lookup.has(name)) add(node, lookup.get(name))
        else
          add(
            node,
            t(
              'Calls ' + name + '. Its behavior depends on its definition.',
              'تابع ' +
                name +
                ' را فراخوانی می‌کند. رفتار آن به تعریفش بستگی دارد.',
            ),
          )
      } else if (node.name === 'ReturnStatement') {
        const value = text(node).slice(6).trim()
        const match = value.match(
          /^(?:functools\.)?reduce\(\s*(?:operator\.)?getitem\s*,\s*(\w+)\s*,\s*(\w+)\s*\)$/,
        )
        if (match) {
          nested = true
          expression = value
          calls.add('getitem')
          add(
            node,
            t(
              'Start at ' +
                match[2] +
                '. For each key in ' +
                match[1] +
                ', replace the current value with current[key]. An empty path returns the starting value.',
              'از ' +
                match[2] +
                ' شروع می‌کند. برای هر کلید در ' +
                match[1] +
                ' مقدار فعلی را با current[key] جایگزین می‌کند. مسیر خالی همان مقدار اولیه را برمی‌گرداند.',
            ),
          )
        } else if (!value || value === 'None')
          add(
            node,
            t(
              'Exits the function with None.',
              'تابع با مقدار None پایان می‌یابد.',
            ),
          )
        else {
          const call = value.match(/^([A-Za-z_]\w*)\(/)?.[1]
          const detail = lookup.get(call)
          add(
            node,
            t('Returns the result of ', 'نتیجهٔ عبارت ') +
              value +
              t(' to the caller.', ' را برمی‌گرداند.') +
              (detail ? ' ' + detail : ''),
          )
        }
      } else if (Object.hasOwn(rules, node.name)) add(node, rules[node.name])
    },
  })
  if (!explanations.size) throw Error('unsupported')
  const functions = Array.from(calls)
    .slice(0, 12)
    .map((name) => ({
      name,
      explanation:
        lookup.get(name) ||
        t(
          'This callable is referenced here. Check its definition for its exact behavior.',
          'برای بررسی رفتار دقیق این تابع، تعریف آن را ببینید.',
        ),
    }))
  const lines = Array.from(explanations, ([line, explanation]) => ({
    line,
    explanation,
  }))
  const card = (question, answer, code = '') => ({
    topic: 'Python',
    question,
    answer,
    code,
  })
  const cards = functions
    .filter((f) => lookup.has(f.name))
    .slice(0, 4)
    .map((f) =>
      card(
        t('What does ' + f.name + ' do?', 'کار ' + f.name + ' چیست؟'),
        f.explanation,
      ),
    )
  const improvement = broad
    ? t(
        'Catch only expected exceptions. For nested indexing, handle KeyError, IndexError and TypeError. A missing path and a stored None can look identical. Use a sentinel if the distinction matters.',
        'فقط خطاهای مورد انتظار را بگیرید. برای دسترسی تودرتو از KeyError و IndexError و TypeError استفاده کنید. اگر تفاوت مسیر ناموجود و مقدار None مهم است از یک مقدار نشانه استفاده کنید.',
      )
    : t(
        'Test a normal input and a boundary case. Document what the caller should expect for each.',
        'یک ورودی معمولی و یک حالت مرزی را آزمایش کنید و نتیجهٔ مورد انتظار را بنویسید.',
      )
  if (broad)
    cards.push(
      card(
        t(
          'Why avoid catching every Exception?',
          'چرا بهتر است همهٔ خطاهای Exception را نگیریم؟',
        ),
        improvement,
      ),
    )
  if (nested) {
    const example = `from functools import reduce
from operator import getitem

data = {"videos": [{"title": "Python"}]}
path = ["videos", 0, "title"]
print(reduce(getitem, path, data))`
    const output = t(
      'Prints Python. The three lookups select the list, its first item, then the title.',
      'خروجی Python است. ابتدا فهرست، سپس اولین عنصر و در پایان عنوان انتخاب می‌شود.',
    )
    cards.unshift(
      card(
        t(
          'How does reduce traverse nested data with getitem?',
          'چطور reduce با getitem داده‌های تودرتو را می‌خواند؟',
        ),
        output,
        example,
      ),
    )
    return {
      summary: t(
        'The lookup follows a sequence of keys or indexes through nested data. It assumes the standard reduce and getitem functions.',
        'با دنبال کردن کلیدها یا اندیس‌ها به مقدار تودرتو می‌رسد. این توضیح بر اساس توابع استاندارد reduce و getitem است.',
      ),
      lines,
      functions,
      example,
      output,
      improvement,
      cards,
      exercises: [
        card(
          t(
            'Rewrite ' + expression + ' as a loop using data and path.',
            'عبارت ' +
              expression +
              ' را با حلقه و متغیرهای data و path بازنویسی کنید.',
          ),
          t(
            'Carry the result of each lookup into the next iteration.',
            'نتیجهٔ هر مرحله را به مرحلهٔ بعد بدهید.',
          ),
          'current = data\nfor key in path:\n    current = current[key]',
        ),
        card(
          t(
            'What does reduce(getitem, [], data) return?',
            'خروجی reduce(getitem, [], data) چیست؟',
          ),
          t(
            'The original data object. There are no keys to apply.',
            'خود شیء data، چون هیچ کلیدی برای پیمایش وجود ندارد.',
          ),
        ),
      ],
    }
  }
  const focus =
    lines.find((l) =>
      source.split('\n')[l.line - 1].trim().startsWith('return'),
    ) || lines.at(-1)
  const code = source.split('\n')[focus.line - 1].trim()
  cards.unshift(
    card(
      t(
        'What does this Python statement do? ',
        'این دستور پایتون چه می‌کند؟ ',
      ) + code.slice(0, 300),
      focus.explanation,
      code,
    ),
  )
  const example = fn
    ? 'import inspect\nprint(inspect.signature(' + fn + '))'
    : 'print(type(42).__name__)'
  const output = fn
    ? t(
        'After defining the function, inspect.signature shows its parameters and annotations.',
        'پس از تعریف تابع، inspect.signature پارامترها و نوع‌های آن را نشان می‌دهد.',
      )
    : t(
        'This example prints int. Apply type() to a value in your snippet to inspect its type.',
        'این مثال int را چاپ می‌کند. برای بررسی نوع یک مقدار از type() استفاده کنید.',
      )
  return {
    summary: fn
      ? t(
          'This snippet defines ' +
            signature +
            '. Follow the steps below to trace its control flow.',
          'این کد ' +
            signature +
            ' را تعریف می‌کند. مراحل زیر جریان اجرای آن را نشان می‌دهد.',
        )
      : t('Python statement walkthrough', 'بررسی دستورهای پایتون'),
    lines,
    functions,
    example,
    output,
    improvement,
    cards,
    exercises: [
      card(
        fn
          ? t(
              'How can you inspect the parameters of ' +
                fn +
                ' without calling it?',
              'چگونه بدون اجرای ' + fn + ' پارامترهای آن را بررسی کنیم؟',
            )
          : t(
              'How do you print the type name of 42?',
              'چطور نام نوع دادهٔ 42 را چاپ کنیم؟',
            ),
        output,
        example,
      ),
    ],
  }
}
