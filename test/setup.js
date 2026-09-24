/* global jest */

jest.mock('@react-native-async-storage/async-storage', () => ({
  clear: jest.fn().mockResolvedValue(undefined),
  getAllKeys: jest.fn().mockResolvedValue([]),
  getItem: jest.fn().mockResolvedValue(null),
  multiGet: jest.fn().mockResolvedValue([]),
  multiRemove: jest.fn().mockResolvedValue(undefined),
  multiSet: jest.fn().mockResolvedValue(undefined),
  removeItem: jest.fn().mockResolvedValue(undefined),
  setItem: jest.fn().mockResolvedValue(undefined),
}));

jest.mock('react-native-device-info', () => ({
  getUniqueId: jest.fn().mockResolvedValue('test-device'),
  getVersion: jest.fn(() => '2.4.0'),
}));

jest.mock('react-native/Libraries/Lists/FlatList', () => {
  const React = require('react');
  const { View } = require('react-native');
  const MockFlatList = React.forwardRef((props, ref) => {
    return React.createElement(
      View,
      { ...props, ref },
      props.data?.map((item, index) =>
        props.renderItem ? props.renderItem({ item, index, separators: {} }) : null
      )
    );
  });
  return {
    __esModule: true,
    default: MockFlatList,
    FlatList: MockFlatList,
  };
});
