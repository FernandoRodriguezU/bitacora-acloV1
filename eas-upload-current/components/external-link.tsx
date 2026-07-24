import { type PropsWithChildren } from 'react';
import { Linking, Text, TouchableOpacity, type TextProps } from 'react-native';

type Props = PropsWithChildren<
  TextProps & {
    href: string;
  }
>;

export function ExternalLink({ href, children, style, ...rest }: Props) {
  return (
    <TouchableOpacity
      activeOpacity={0.75}
      onPress={() => {
        Linking.openURL(href);
      }}>
      <Text style={style} {...rest}>
        {children}
      </Text>
    </TouchableOpacity>
  );
}
