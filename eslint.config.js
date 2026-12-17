const expo = require('eslint-config-expo/flat')

module.exports = [
  ...expo,
  { ignores: ['dist/**'] },
  { rules: { curly: ['error', 'all'] } },
]
